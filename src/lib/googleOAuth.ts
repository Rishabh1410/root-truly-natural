export const GOOGLE_OAUTH_COOKIE_NAME = "root_google_oauth";
const OAUTH_COOKIE_MAX_AGE_SECONDS = 600;

export interface GoogleOAuthCookiePayload {
  state: string;
  nonce: string;
  next: string;
  exp: number;
}

export interface GoogleOAuthServerConfig {
  clientId: string;
  clientSecret: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

async function readLocalDotEnv(): Promise<Record<string, string>> {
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

export async function getGoogleOAuthServerConfig(): Promise<GoogleOAuthServerConfig> {
  const localEnv = await readLocalDotEnv();
  const read = (key: string) => (process.env?.[key] || localEnv[key] || "").trim();

  return {
    clientId: read("GOOGLE_CLIENT_ID") || read("VITE_GOOGLE_CLIENT_ID"),
    clientSecret: read("GOOGLE_CLIENT_SECRET"),
    supabaseUrl: (read("SUPABASE_URL") || read("VITE_SUPABASE_URL")).replace(/\/+$/, ""),
    supabaseAnonKey: read("SUPABASE_ANON_KEY") || read("VITE_SUPABASE_ANON_KEY"),
  };
}

/**
 * Only allows same-origin relative paths so open-redirect attacks are impossible.
 */
export function sanitizeNextPath(rawNext: string | null | undefined): string {
  const value = (rawNext || "").trim();
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/account";
  }
  if (/[\r\n\0]/.test(value)) {
    return "/account";
  }
  return value;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + padding);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function generateRandomToken(byteLength = 24): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0 && a.length > 0;
}

async function computeHmacSignature(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return bytesToBase64Url(new Uint8Array(sig));
}

export async function encodeSignedOAuthCookie(
  payload: Omit<GoogleOAuthCookiePayload, "exp">,
  secret: string,
): Promise<string> {
  const fullPayload: GoogleOAuthCookiePayload = {
    ...payload,
    exp: Date.now() + OAUTH_COOKIE_MAX_AGE_SECONDS * 1000,
  };
  const encodedBody = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(fullPayload)));
  const sig = await computeHmacSignature(encodedBody, secret);
  return `${encodedBody}.${sig}`;
}

export async function decodeSignedOAuthCookie(
  rawCookieValue: string | undefined,
  secret: string,
): Promise<GoogleOAuthCookiePayload | null> {
  if (!rawCookieValue || !secret) return null;
  const parts = rawCookieValue.split(".");
  if (parts.length !== 2) return null;
  const [encodedBody, receivedSig] = parts;
  if (!encodedBody || !receivedSig) return null;

  const expectedSig = await computeHmacSignature(encodedBody, secret);
  if (!constantTimeEqual(receivedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(base64UrlToBytes(encodedBody)),
    ) as GoogleOAuthCookiePayload;
    if (
      !parsed ||
      typeof parsed.state !== "string" ||
      typeof parsed.nonce !== "string" ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return {
      state: parsed.state,
      nonce: parsed.nonce,
      next: sanitizeNextPath(parsed.next),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (!name) continue;
    try {
      result[name] = decodeURIComponent(val);
    } catch {
      result[name] = val;
    }
  }
  return result;
}

export function buildOAuthCookieHeader(value: string, isHttps: boolean): string {
  const parts = [
    `${GOOGLE_OAUTH_COOKIE_NAME}=${encodeURIComponent(value)}`,
    "Path=/api/auth/google",
    `Max-Age=${OAUTH_COOKIE_MAX_AGE_SECONDS}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function clearOAuthCookieHeader(isHttps: boolean): string {
  const parts = [
    `${GOOGLE_OAUTH_COOKIE_NAME}=`,
    "Path=/api/auth/google",
    "Max-Age=0",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}
