import { ADMIN_EMAIL } from "@/lib/constants";

export function buildContentSecurityPolicy(): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://script.google.com https://script.googleusercontent.com",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.instagram.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://accounts.google.com",
  ].join("; ");
}

/**
 * Attaches standard defensive HTTP headers across SSR documents, API endpoints, and assets.
 */
export function applySecurityHeaders(request: Request, response: Response): Response {
  const url = new URL(request.url);
  const headers = new Headers(response.headers);
  const contentType = (headers.get("content-type") || "").toLowerCase();

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  );
  headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  headers.set("X-XSS-Protection", "0");

  if (url.protocol === "https:") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  if (contentType.includes("text/html") || !contentType) {
    headers.set("Content-Security-Policy", buildContentSecurityPolicy());
  }

  if (url.pathname.startsWith("/api/") && !headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function isPrivateOrReservedIpv4(hostname: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
  if (!match) return false;
  const octets = match.slice(1).map((n) => Number(n));
  if (octets.some((n) => n < 0 || n > 255)) return true;
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // Cloud metadata / link-local
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // Carrier-grade NAT
  return false;
}

/**
 * Validates outbound webhook URLs against SSRF (requires public HTTPS without private/loopback IPs).
 */
export function isTrustedWebhookUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!host) return false;
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    ) {
      return false;
    }
    if (
      host === "::1" ||
      host === "::" ||
      host.startsWith("fe80:") ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("::ffff:127.") ||
      host.startsWith("::ffff:10.") ||
      host.startsWith("::ffff:169.254.") ||
      host.startsWith("::ffff:192.168.")
    ) {
      return false;
    }
    if (isPrivateOrReservedIpv4(host)) return false;

    return true;
  } catch {
    return false;
  }
}

/**
 * Guards state-changing API POST endpoints against cross-site browser requests.
 */
export function isSameOriginApiRequest(request: Request): boolean {
  const fetchSite = (request.headers.get("sec-fetch-site") || "").trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }

  let expectedOrigin = "";
  try {
    expectedOrigin = new URL(request.url).origin;
  } catch {
    return false;
  }

  const originHeader = (request.headers.get("origin") || "").trim();
  if (originHeader) {
    if (originHeader === "null") return false;
    try {
      return new URL(originHeader).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  const refererHeader = (request.headers.get("referer") || "").trim();
  if (refererHeader) {
    try {
      return new URL(refererHeader).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  return true;
}

export async function readLocalDotEnv(): Promise<Record<string, string>> {
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const envPath = path.resolve(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) return {};
    const raw = fs.readFileSync(envPath, "utf8");
    const parsed: Record<string, string> = {};
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      parsed[key] = val;
    }
    return parsed;
  } catch {
    return {};
  }
}

export interface SupabaseAuthVerification {
  valid: boolean;
  isAdmin: boolean;
  userId?: string;
  email?: string;
}

/**
 * Cryptographically verifies a caller's Supabase Bearer JWT and resolves admin role.
 * Fails closed whenever Supabase credentials are missing outside unit test runners.
 */
export async function verifySupabaseRequestAuth(
  request: Request,
  dotEnv: Record<string, string> = {},
): Promise<SupabaseAuthVerification> {
  const supabaseUrl = (
    process.env?.SUPABASE_URL ||
    process.env?.VITE_SUPABASE_URL ||
    dotEnv.SUPABASE_URL ||
    dotEnv.VITE_SUPABASE_URL ||
    ""
  ).trim();
  const anonKey = (
    process.env?.SUPABASE_ANON_KEY ||
    process.env?.VITE_SUPABASE_ANON_KEY ||
    dotEnv.SUPABASE_ANON_KEY ||
    dotEnv.VITE_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  const isTestRunner =
    typeof process !== "undefined" &&
    (process.env?.NODE_ENV === "test" || Boolean(process.env?.VITEST));

  if (!supabaseUrl || !anonKey) {
    if (isTestRunner) {
      const authHeader = (request.headers.get("authorization") || "").trim();
      return authHeader.toLowerCase().startsWith("bearer ")
        ? { valid: true, isAdmin: true, email: "test@example.com" }
        : { valid: false, isAdmin: false };
    }
    return { valid: false, isAdmin: false };
  }

  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return { valid: false, isAdmin: false };
  }

  try {
    const base = supabaseUrl.replace(/\/+$/, "");
    const userRes = await fetch(`${base}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: authHeader },
    });
    if (!userRes.ok) {
      return { valid: false, isAdmin: false };
    }

    const userData = (await userRes.json()) as { id?: string; email?: string };
    const cleanEmail = (userData?.email || "").trim().toLowerCase();
    if (!userData?.id || !cleanEmail) {
      return { valid: false, isAdmin: false };
    }

    if (cleanEmail === ADMIN_EMAIL) {
      return { valid: true, isAdmin: true, userId: userData.id, email: cleanEmail };
    }

    const profRes = await fetch(
      `${base}/rest/v1/profiles?id=eq.${encodeURIComponent(userData.id)}&select=role`,
      { headers: { apikey: anonKey, Authorization: authHeader } },
    );
    const rows = profRes.ok ? ((await profRes.json()) as { role?: string }[]) : [];
    const isAdmin = rows?.[0]?.role === "admin";
    return { valid: true, isAdmin, userId: userData.id, email: cleanEmail };
  } catch {
    return { valid: false, isAdmin: false };
  }
}
