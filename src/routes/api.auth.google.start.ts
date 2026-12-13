import { createFileRoute } from "@tanstack/react-router";
import {
  buildOAuthCookieHeader,
  encodeSignedOAuthCookie,
  generateRandomToken,
  getGoogleOAuthServerConfig,
  sanitizeNextPath,
  sha256Hex,
} from "@/lib/googleOAuth";

async function handleGoogleStart(request: Request): Promise<Response> {
  const reqUrl = new URL(request.url);
  const nextPath = sanitizeNextPath(reqUrl.searchParams.get("next"));
  const config = await getGoogleOAuthServerConfig();

  // Graceful fallback to hosted Supabase OAuth when direct Google OAuth secrets are unset.
  if (!config.clientId || !config.clientSecret) {
    if (config.supabaseUrl) {
      const supabaseAuthUrl = new URL(`${config.supabaseUrl}/auth/v1/authorize`);
      supabaseAuthUrl.searchParams.set("provider", "google");
      supabaseAuthUrl.searchParams.set("redirect_to", `${reqUrl.origin}${nextPath}`);
      return Response.redirect(supabaseAuthUrl.toString(), 302);
    }
    return Response.redirect(
      `${reqUrl.origin}/account?auth_error=${encodeURIComponent("Google sign-in is not configured.")}`,
      302,
    );
  }

  const state = generateRandomToken(24);
  const nonce = generateRandomToken(24);
  const hashedNonce = await sha256Hex(nonce);
  const signedCookie = await encodeSignedOAuthCookie(
    { state, nonce, next: nextPath },
    config.clientSecret,
  );

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", config.clientId);
  googleAuthUrl.searchParams.set("redirect_uri", `${reqUrl.origin}/api/auth/google/callback`);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("nonce", hashedNonce);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const headers = new Headers({
    Location: googleAuthUrl.toString(),
    "Cache-Control": "no-store",
  });
  headers.append("Set-Cookie", buildOAuthCookieHeader(signedCookie, reqUrl.protocol === "https:"));

  return new Response(null, { status: 302, headers });
}

export const Route = createFileRoute("/api/auth/google/start")({
  server: {
    handlers: {
      GET: async ({ request }) => handleGoogleStart(request),
    },
  },
});
