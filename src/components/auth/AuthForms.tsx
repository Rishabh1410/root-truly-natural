import { useEffect, useState } from "react";
import { authService } from "@/services/authService";
import { SecurityLogger } from "@/lib/security";
import { ShieldCheck, Loader2, AlertCircle } from "lucide-react";

export type AuthMode = "google";

interface AuthFormsProps {
  onSuccess?: () => void;
  eyebrowText?: string;
  heading?: string;
  subtitle?: string;
  embedded?: boolean;
}

export function AuthForms({
  onSuccess,
  eyebrowText = "Sign in",
  heading = "Continue with Google.",
  subtitle = "Sign in securely with your Google account to view your orders, saved delivery addresses, and wishlist.",
  embedded = false,
}: AuthFormsProps) {
  const [submitting, setSubmitting] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const err = params.get("auth_error");
    if (err) {
      setAuthError(err);
      params.delete("auth_error");
      const remaining = params.toString();
      const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ""}${window.location.hash || ""}`;
      try {
        window.history.replaceState(null, "", nextUrl);
      } catch {
        // ignore history error
      }
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    setFallbackUrl(null);
    setAuthError(null);
    let navigating = false;
    try {
      SecurityLogger.logSecurityEvent(
        "OAUTH_INITIATION",
        "User initiated Google OAuth login flow",
        "INFO",
      );
      const { ok, url } = await authService.loginWithGoogle();
      if (ok && url) {
        navigating = true;
        setFallbackUrl(url);
        setTimeout(() => {
          setSubmitting(false);
        }, 3000);
      } else if (ok) {
        onSuccess?.();
      }
    } finally {
      if (!navigating) {
        setSubmitting(false);
      }
    }
  };

  return (
    <div
      className={
        embedded
          ? "space-y-6 animate-fade-in"
          : "bg-charcoal p-6 sm:p-10 lg:p-14 space-y-8 animate-fade-in"
      }
    >
      <div className="space-y-4 max-w-md">
        <p className="eyebrow">{eyebrowText}</p>
        <h2 className="font-display text-3xl sm:text-4xl text-bone">{heading}</h2>
        <p className="text-bone/60 text-sm leading-relaxed">{subtitle}</p>
      </div>

      <div className="max-w-md space-y-6 pt-2">
        {authError && (
          <div className="border border-red-500/40 bg-red-500/10 p-4 flex items-start gap-3 text-xs text-red-200 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          className={`w-full py-4 px-6 text-[11px] tracking-[0.22em] uppercase border flex items-center justify-center gap-3 transition-all duration-300 font-medium ${
            submitting
              ? "bg-bone/10 text-bone/45 border-hairline cursor-not-allowed"
              : "bg-bone text-charcoal border-bone hover:bg-transparent hover:text-bone"
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Redirecting to Google...</span>
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1c-6.076 0-11 4.924-11 11s4.924 11 11 11c6.34 0 10.553-4.434 10.553-10.74 0-.724-.077-1.274-.173-1.685H12.24z" />
              </svg>
              <span>Sign In with Google</span>
            </>
          )}
        </button>

        {fallbackUrl && (
          <div className="text-center">
            <a
              href={fallbackUrl}
              target="_top"
              rel="noopener noreferrer"
              className="text-xs text-emerald underline underline-offset-4 hover:text-bone transition-colors"
            >
              Not redirected automatically? Click here to continue to Google →
            </a>
          </div>
        )}

        <div className="border-t border-hairline pt-5 flex items-start gap-2.5 text-[11px] text-bone/45 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
          <span>
            Passwordless authentication powered by Google OAuth. Your session stays synced across
            devices.
          </span>
        </div>
      </div>
    </div>
  );
}
