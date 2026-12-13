import { supabase, isConfigured } from "@/lib/supabase";
import { ADMIN_EMAIL } from "@/lib/constants";
import { UserProfile, SupabaseSession } from "@/types";
import { AuthError } from "@/lib/exceptions";

const PROFILE_STORAGE_KEY = "root_user_profile";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getStoredProfile(): UserProfile | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.email === "user@example.com") {
          localStorage.removeItem(PROFILE_STORAGE_KEY);
          return null;
        }
        // Purge stale mock profiles when live Supabase is active
        if (isConfigured && (!parsed?.id || !UUID_RE.test(String(parsed.id)))) {
          localStorage.removeItem(PROFILE_STORAGE_KEY);
          localStorage.removeItem("root_auth_supabase_session");
          return null;
        }
        // Never trust unverified localStorage admin flags in live Supabase mode except permanent owner
        if (isConfigured && parsed) {
          const cleanEmail = String(parsed.email || "").trim().toLowerCase();
          return {
            ...parsed,
            email: cleanEmail,
            role: cleanEmail === ADMIN_EMAIL ? "admin" : "customer",
          };
        }
        return parsed;
      }
    }
  } catch (e) {
    console.warn("[Auth Repository] Failed reading profile from localStorage:", e);
  }
  return null;
}

function saveStoredProfile(profile: UserProfile | null): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      if (profile) {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      }
    }
  } catch (e) {
    console.warn("[Auth Repository] Failed saving profile to localStorage:", e);
  }
}

function determineUserRole(email: string, dbRole?: unknown): "admin" | "customer" {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (cleanEmail === ADMIN_EMAIL) return "admin";
  return dbRole === "admin" ? "admin" : "customer";
}

// Simple local fallback state for authentication session
let localUserSession: UserProfile | null = getStoredProfile();
const authListeners = new Set<(user: UserProfile | null) => void>();
let supabaseAuthInitialized = false;
let initialSessionPromise: Promise<UserProfile | null> | null = null;

function buildProfileFromSessionUser(
  user: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
    created_at?: string;
  },
  fallbackName?: string,
  dbRole?: unknown,
): UserProfile {
  const cleanEmail = (user.email || "").trim().toLowerCase();
  const role = determineUserRole(cleanEmail, dbRole);
  return {
    id: user.id,
    email: cleanEmail,
    fullName:
      fallbackName ||
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      (role === "admin" ? "Root Administrator" : cleanEmail.split("@")[0]),
    role,
    createdAt: user.created_at || new Date().toISOString(),
  };
}

function enrichProfileAsync(userId: string, baseProfile: UserProfile) {
  if (!isConfigured || !UUID_RE.test(userId)) return;
  setTimeout(async () => {
    try {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name, phone, role")
        .eq("id", userId)
        .single();
      if (!profileData) return;
      const nextRole = determineUserRole(baseProfile.email, profileData.role);
      const nextName = profileData.full_name || baseProfile.fullName;
      const nextPhone =
        typeof (profileData as Record<string, unknown>).phone === "string"
          ? String((profileData as Record<string, unknown>).phone)
          : baseProfile.phone;
      if (
        nextName !== baseProfile.fullName ||
        nextRole !== baseProfile.role ||
        nextPhone !== baseProfile.phone
      ) {
        const enriched: UserProfile = {
          ...baseProfile,
          fullName: nextName,
          phone: nextPhone,
          role: nextRole,
        };
        saveStoredProfile(enriched);
        localUserSession = enriched;
        authRepository.triggerListeners(enriched);
      }
    } catch {
      // Non-blocking enrichment failure is safe to ignore
    }
  }, 50);
}

export const authRepository = {
  async signUp(email: string, password: string, fullName?: string): Promise<UserProfile> {
    const cleanEmail = email.trim().toLowerCase();
    const role = determineUserRole(cleanEmail);
    const resolvedName =
      fullName || (role === "admin" ? "Root Administrator" : cleanEmail.split("@")[0]);

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: resolvedName,
        },
      },
    });

    if (error) {
      throw new AuthError(error.message, error);
    }

    const user = data.user;
    if (!user) {
      throw new AuthError("Registration completed but no user details returned.");
    }

    // Store/update profile table in Supabase
    try {
      await supabase.from("profiles").upsert({
        id: user.id,
        email: cleanEmail,
        full_name: resolvedName,
        role,
      });
    } catch (profileErr) {
      console.warn("[Auth Repository] Failed to create database profile:", profileErr);
    }

    const profile: UserProfile = {
      id: user.id,
      email: cleanEmail,
      fullName: resolvedName,
      role,
      createdAt: user.created_at || new Date().toISOString(),
    };

    saveStoredProfile(profile);
    localUserSession = profile;
    this.triggerListeners(profile);
    return profile;
  },

  async signIn(email: string, password: string): Promise<UserProfile> {
    const cleanEmail = email.trim().toLowerCase();
    const role = determineUserRole(cleanEmail);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      throw new AuthError(error.message, error);
    }

    const user = data.user;
    if (!user) {
      throw new AuthError("Sign in completed but no user details returned.");
    }

    // Fetch additional profile data if exists (only ADMIN_EMAIL may hold admin role)
    let fullName = "";
    const resolvedRole = determineUserRole(cleanEmail);
    try {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();
      if (profileData && profileData.full_name) {
        fullName = profileData.full_name;
      }
    } catch (profileErr) {
      console.warn("[Auth Repository] Profile table not fetched:", profileErr);
    }

    const resolvedFullName =
      fullName ||
      (user.user_metadata?.full_name as string) ||
      (resolvedRole === "admin" ? "Root Administrator" : cleanEmail.split("@")[0]);

    const profile: UserProfile = {
      id: user.id,
      email: cleanEmail,
      fullName: resolvedFullName,
      role: resolvedRole,
      createdAt: user.created_at || new Date().toISOString(),
    };

    saveStoredProfile(profile);
    localUserSession = profile;
    this.triggerListeners(profile);
    return profile;
  },

  async signInWithGoogle(): Promise<string | null> {
    if (isConfigured && typeof window !== "undefined") {
      const nextPath =
        window.location.pathname && window.location.pathname.startsWith("/")
          ? `${window.location.pathname}${window.location.search || ""}`
          : "/account";
      const startUrl = `/api/auth/google/start?next=${encodeURIComponent(nextPath)}`;
      window.location.assign(startUrl);
      return startUrl;
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      throw new AuthError(error.message, error);
    }

    if (!data?.url) {
      const profile = await this.getCurrentUser();
      this.triggerListeners(profile);
      return null;
    }

    // supabase.auth.signInWithOAuth already invokes window.location.assign(data.url) natively;
    // avoid calling window.location.assign a second time so we do not abort the in-flight navigation.
    return data.url;
  },

  async forgotPassword(email: string): Promise<void> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/account?type=recovery`,
      });
      if (error) {
        throw new AuthError(error.message, error);
      }
    } catch (error) {
      console.warn("[Auth Repository] Forgot password initialization failed:", error);
      throw error;
    }
  },

  async resetPassword(password: string): Promise<void> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });
      if (error) {
        throw new AuthError(error.message, error);
      }
    } catch (error) {
      console.warn("[Auth Repository] Reset password failed:", error);
      throw error;
    }
  },

  async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn(
        "[Auth Repository] Error signing out of Supabase. Clearing local memory session:",
        error,
      );
    } finally {
      saveStoredProfile(null);
      localUserSession = null;
      this.triggerListeners(null);
    }
  },

  async getCurrentUser(): Promise<UserProfile | null> {
    const stored = getStoredProfile();
    if (typeof window === "undefined") {
      return stored;
    }

    try {
      // Guard against navigator.locks / network hang during OAuth callback
      const sessionResult = await Promise.race([
        supabase.auth.getSession(),
        new Promise<{ data: { session: null }; error: Error }>((resolve) =>
          setTimeout(
            () => resolve({ data: { session: null }, error: new Error("Session check timeout") }),
            4000,
          ),
        ),
      ]);

      const {
        data: { session },
        error,
      } = sessionResult;

      if (error || !session || !session.user || !session.user.email) {
        localUserSession = stored;
        return stored;
      }

      const user = session.user;
      const cleanEmail = (user.email || "").trim().toLowerCase();
      if (!cleanEmail || cleanEmail === "user@example.com") {
        saveStoredProfile(null);
        localUserSession = null;
        return null;
      }

      const cachedRole = isConfigured
        ? undefined
        : stored?.email?.toLowerCase() === cleanEmail
          ? stored.role
          : undefined;
      const profile = buildProfileFromSessionUser(user, stored?.fullName, cachedRole);
      saveStoredProfile(profile);
      localUserSession = profile;
      enrichProfileAsync(user.id, profile);
      return profile;
    } catch (error) {
      console.warn(
        "[Auth Repository] Failed to check Supabase session. Returning local session:",
        error,
      );
      localUserSession = stored;
      return stored;
    }
  },

  onSessionChange(callback: (user: UserProfile | null) => void): () => void {
    authListeners.add(callback);

    // Initialize shared Supabase auth listener once (never await PostgREST inside onAuthStateChange)
    if (!supabaseAuthInitialized) {
      supabaseAuthInitialized = true;
      supabase.auth.onAuthStateChange((event, session) => {
        console.info(`[Auth Repository] Session State Change Triggered: ${event}`);
        if (session && session.user && session.user.email) {
          const cleanEmail = session.user.email.trim().toLowerCase();
          if (cleanEmail === "user@example.com") {
            saveStoredProfile(null);
            localUserSession = null;
            this.triggerListeners(null);
            return;
          }

          const storedProfile = getStoredProfile();
          const cachedRole = isConfigured
            ? undefined
            : storedProfile?.email?.toLowerCase() === cleanEmail
              ? storedProfile.role
              : undefined;
          const profile = buildProfileFromSessionUser(session.user, storedProfile?.fullName, cachedRole);
          saveStoredProfile(profile);
          localUserSession = profile;
          this.triggerListeners(profile);
          enrichProfileAsync(session.user.id, profile);

          // Clean OAuth callback query/hash params once session is established
          if (
            event === "SIGNED_IN" &&
            typeof window !== "undefined" &&
            (window.location.search.includes("code=") ||
              window.location.hash.includes("access_token="))
          ) {
            try {
              window.history.replaceState(null, "", window.location.pathname);
            } catch {
              // ignore history error
            }
          }
        } else if (event === "SIGNED_OUT") {
          saveStoredProfile(null);
          localUserSession = null;
          this.triggerListeners(null);
        }
      });
    }

    // Share initial getCurrentUser call across concurrent mounts
    if (!initialSessionPromise) {
      initialSessionPromise = this.getCurrentUser().finally(() => {
        initialSessionPromise = null;
      });
    }
    initialSessionPromise.then((u) => {
      if (authListeners.has(callback)) {
        callback(u);
      }
    });

    return () => {
      authListeners.delete(callback);
    };
  },

  triggerListeners(user: UserProfile | null) {
    authListeners.forEach((listener) => {
      try {
        listener(user);
      } catch (err) {
        console.error("[Auth Repository] Subscriber callback failed:", err);
      }
    });
  },
};

export default authRepository;
