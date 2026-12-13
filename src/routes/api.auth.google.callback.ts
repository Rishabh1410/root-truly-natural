import { createFileRoute } from "@tanstack/react-router";
import {
  clearOAuthCookieHeader,
  constantTimeEqual,
  decodeSignedOAuthCookie,
  getGoogleOAuthServerConfig,
  GOOGLE_OAUTH_COOKIE_NAME,
  parseCookies,
} from "@/lib/googleOAuth";

function redirectWithClearedCookie(location: string, isHttps: boolean): Response {
  const headers = new Headers({
    Location: location,
    "Cache-Control": "no-store",
  });
  headers.append("Set-Cookie", clearOAuthCookieHeader(isHttps));
  return new Response(null, { status: 302, headers });
}

async function handleGoogleCallback(request: Request): Promise<Response> {
  const reqUrl = new URL(request.url);
  const isHttps = reqUrl.protocol === "https:";
  const config = await getGoogleOAuthServerConfig();

  const cookies = parseCookies(request.headers.get("cookie"));
  const cookiePayload = await decodeSignedOAuthCookie(
    cookies[GOOGLE_OAUTH_COOKIE_NAME],
    config.clientSecret,
  );
  const nextPath = cookiePayload?.next || "/account";

  const oauthError = reqUrl.searchParams.get("error");
  if (oauthError) {
    const message =
      oauthError === "access_denied"
        ? "Google sign-in was cancelled."
        : `Google sign-in failed (${oauthError}).`;
    return redirectWithClearedCookie(
      `${reqUrl.origin}${nextPath}?auth_error=${encodeURIComponent(message)}`,
      isHttps,
    );
  }

  const code = reqUrl.searchParams.get("code") || "";
  const state = reqUrl.searchParams.get("state") || "";

  if (
    !config.clientId ||
    !config.clientSecret ||
    !config.supabaseUrl ||
    !config.supabaseAnonKey ||
    !cookiePayload ||
    !code ||
    !constantTimeEqual(state, cookiePayload.state)
  ) {
    return redirectWithClearedCookie(
      `${reqUrl.origin}/account?auth_error=${encodeURIComponent("Your Google sign-in session expired or could not be verified. Please try again.")}`,
      isHttps,
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: `${reqUrl.origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
      id_token?: string;
      error_description?: string;
      error?: string;
    };

    if (!tokenRes.ok || !tokenJson.id_token) {
      const msg = tokenJson.error_description || tokenJson.error || "Google token exchange failed.";
      return redirectWithClearedCookie(
        `${reqUrl.origin}/account?auth_error=${encodeURIComponent(msg)}`,
        isHttps,
      );
    }

    const sbRes = await fetch(`${config.supabaseUrl}/auth/v1/token?grant_type=id_token`, {
      method: "POST",
      headers: {
        apikey: config.supabaseAnonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        provider: "google",
        id_token: tokenJson.id_token,
        nonce: cookiePayload.nonce,
      }),
    });

    const sbJson = (await sbRes.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      token_type?: string;
      msg?: string;
      error_description?: string;
    };

    if (!sbRes.ok || !sbJson.access_token || !sbJson.refresh_token) {
      const msg =
        sbJson.error_description || sbJson.msg || "Could not complete sign-in with Supabase.";
      return redirectWithClearedCookie(
        `${reqUrl.origin}/account?auth_error=${encodeURIComponent(msg)}`,
        isHttps,
      );
    }

    const fragment = new URLSearchParams({
      access_token: sbJson.access_token,
      refresh_token: sbJson.refresh_token,
      expires_in: String(sbJson.expires_in ?? 3600),
      token_type: sbJson.token_type || "bearer",
    }).toString();

    return redirectWithClearedCookie(`${reqUrl.origin}${nextPath}#${fragment}`, isHttps);
  } catch {
    return redirectWithClearedCookie(
      `${reqUrl.origin}/account?auth_error=${encodeURIComponent("Network error completing Google sign-in. Please try again.")}`,
      isHttps,
    );
  }
}

export const Route = createFileRoute("/api/auth/google/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => handleGoogleCallback(request),
    },
  },
});
