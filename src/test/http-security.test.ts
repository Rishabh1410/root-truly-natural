import { describe, it, expect, vi, afterEach } from "vitest";
import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
  isSameOriginApiRequest,
  isTrustedWebhookUrl,
  verifySupabaseRequestAuth,
} from "../lib/httpSecurity";
import { handleEmailAlertRequest } from "../routes/api.order-email-alert";
import { handleWhatsappAlertRequest } from "../routes/api.whatsapp-order-alert";

describe("HTTP Security, SSRF & API Authorization Controls", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Response Security Headers & CSP", () => {
    it("applies defensive headers and CSP on HTML documents over HTTPS", () => {
      const req = new Request("https://trulyroot.com/shop");
      const raw = new Response("<html><body>Root</body></html>", {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      });

      const secured = applySecurityHeaders(req, raw);
      expect(secured.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(secured.headers.get("X-Frame-Options")).toBe("DENY");
      expect(secured.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
      expect(secured.headers.get("Permissions-Policy")).toContain("camera=()");
      expect(secured.headers.get("Strict-Transport-Security")).toBe(
        "max-age=31536000; includeSubDomains",
      );
      expect(secured.headers.get("Content-Security-Policy")).toBe(buildContentSecurityPolicy());
      expect(secured.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    });

    it("adds Cache-Control: no-store on /api/* endpoints and omits HSTS on localhost HTTP", () => {
      const req = new Request("http://localhost:8080/api/order-email-alert");
      const raw = Response.json({ ok: true });

      const secured = applySecurityHeaders(req, raw);
      expect(secured.headers.get("Cache-Control")).toBe("no-store");
      expect(secured.headers.get("Strict-Transport-Security")).toBeNull();
    });
  });

  describe("SSRF Outbound Webhook Validation", () => {
    it("allows legitimate public HTTPS webhooks", () => {
      expect(isTrustedWebhookUrl("https://script.google.com/macros/s/abc/exec")).toBe(true);
      expect(isTrustedWebhookUrl("https://hooks.example.com/orders")).toBe(true);
    });

    it("blocks HTTP, loopback, link-local metadata, private RFC1918 IPs, and credentials", () => {
      const dangerousUrls = [
        "http://script.google.com/macros/s/abc/exec",
        "https://localhost/admin",
        "https://127.0.0.1:8080/internal",
        "https://169.254.169.254/latest/meta-data/",
        "https://10.0.0.5/secret",
        "https://192.168.1.1/router",
        "https://172.16.0.10/internal",
        "https://[::1]/loopback",
        "https://user:pass@example.com/hook",
        "javascript:alert(1)",
      ];

      for (const bad of dangerousUrls) {
        expect(isTrustedWebhookUrl(bad)).toBe(false);
      }
    });
  });

  describe("Cross-Site CSRF Origin Guard", () => {
    it("blocks cross-site Sec-Fetch-Site and mismatched Origin headers", () => {
      const crossSite = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
        headers: { "sec-fetch-site": "cross-site", origin: "https://evil.example" },
      });
      expect(isSameOriginApiRequest(crossSite)).toBe(false);

      const mismatchedOrigin = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
        headers: { origin: "https://evil.example" },
      });
      expect(isSameOriginApiRequest(mismatchedOrigin)).toBe(false);

      const nullOrigin = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
        headers: { origin: "null" },
      });
      expect(isSameOriginApiRequest(nullOrigin)).toBe(false);
    });

    it("allows matching same-origin API requests", () => {
      const sameOrigin = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
        headers: { "sec-fetch-site": "same-origin", origin: "https://trulyroot.com" },
      });
      expect(isSameOriginApiRequest(sameOrigin)).toBe(true);
    });
  });

  describe("API Endpoint Authorization & Relay Protection", () => {
    it("rejects unauthenticated requests to email and whatsapp alert endpoints", async () => {
      const unauthEmailReq = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://trulyroot.com" },
        body: JSON.stringify({
          to: "victim@example.com",
          subject: "Spam",
          html: "<p>Spam</p>",
          eventType: "order_placed",
        }),
      });
      const emailRes = await handleEmailAlertRequest(unauthEmailReq);
      expect(emailRes.status).toBe(401);

      const unauthWhatsappReq = new Request("https://trulyroot.com/api/whatsapp-order-alert", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://trulyroot.com" },
        body: JSON.stringify({ message: "hi" }),
      });
      const waRes = await handleWhatsappAlertRequest(unauthWhatsappReq);
      expect(waRes.status).toBe(403);
    });

    it("rejects cross-site POSTs even when Authorization header is attached", async () => {
      const csrfReq = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://attacker.example",
          "sec-fetch-site": "cross-site",
          authorization: "Bearer forged-token",
        },
        body: JSON.stringify({ subject: "Test", html: "<p>Hi</p>" }),
      });
      const res = await handleEmailAlertRequest(csrfReq);
      expect(res.status).toBe(403);
    });

    it("requires valid Bearer token in verifySupabaseRequestAuth", async () => {
      const missingAuth = new Request("https://trulyroot.com/api/order-email-alert", {
        method: "POST",
      });
      const result = await verifySupabaseRequestAuth(missingAuth);
      expect(result.valid).toBe(false);
      expect(result.isAdmin).toBe(false);
    });
  });
});
