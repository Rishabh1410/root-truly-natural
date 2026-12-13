import { describe, it, expect } from "vitest";
import {
  constantTimeEqual,
  decodeSignedOAuthCookie,
  encodeSignedOAuthCookie,
  parseCookies,
  sanitizeNextPath,
  sha256Hex,
} from "../lib/googleOAuth";

describe("Direct Google OAuth Helpers", () => {
  it("sanitizes redirect next paths to prevent open redirects", () => {
    expect(sanitizeNextPath("/account/orders")).toBe("/account/orders");
    expect(sanitizeNextPath("/checkout?coupon=FREEDEL")).toBe("/checkout?coupon=FREEDEL");
    expect(sanitizeNextPath("https://evil.example/phish")).toBe("/account");
    expect(sanitizeNextPath("//evil.example")).toBe("/account");
    expect(sanitizeNextPath("/\\evil.example")).toBe("/account");
    expect(sanitizeNextPath("")).toBe("/account");
  });

  it("computes SHA-256 hex digest for Supabase id_token nonce validation", async () => {
    const hash = await sha256Hex("test-nonce-123");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    const sameHash = await sha256Hex("test-nonce-123");
    expect(hash).toBe(sameHash);
  });

  it("signs, verifies, and rejects tampered OAuth state cookies", async () => {
    const secret = "test-google-client-secret";
    const token = await encodeSignedOAuthCookie(
      { state: "state-abc", nonce: "nonce-xyz", next: "/checkout" },
      secret,
    );

    const parsed = await decodeSignedOAuthCookie(token, secret);
    expect(parsed?.state).toBe("state-abc");
    expect(parsed?.nonce).toBe("nonce-xyz");
    expect(parsed?.next).toBe("/checkout");

    const tampered = `${token.slice(0, -2)}aa`;
    expect(await decodeSignedOAuthCookie(tampered, secret)).toBeNull();
    expect(await decodeSignedOAuthCookie(token, "wrong-secret")).toBeNull();
  });

  it("parses HTTP cookie headers and verifies constant-time equality", () => {
    const cookies = parseCookies("foo=bar; root_google_oauth=abc.def; baz=123");
    expect(cookies.root_google_oauth).toBe("abc.def");
    expect(constantTimeEqual("abc123", "abc123")).toBe(true);
    expect(constantTimeEqual("abc123", "abc124")).toBe(false);
    expect(constantTimeEqual("short", "longer")).toBe(false);
    expect(constantTimeEqual("", "")).toBe(false);
  });
});
