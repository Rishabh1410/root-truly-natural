import { createFileRoute } from "@tanstack/react-router";
import { ADMIN_EMAIL, COMPANY_DETAILS } from "@/lib/constants";

interface EmailVaultSecrets {
  resendApiKey?: string;
  brevoApiKey?: string;
  emailWebhookUrl?: string;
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

interface PublicContactEmailConfig {
  email?: string;
  notificationEmail?: string;
  emailNotificationsEnabled?: boolean;
  emailSenderAddress?: string;
}

async function verifyAdminAccessToken(request: Request): Promise<boolean> {
  const supabaseUrl = process.env?.SUPABASE_URL || process.env?.VITE_SUPABASE_URL;
  const anonKey = process.env?.SUPABASE_ANON_KEY || process.env?.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) return true; // test/local mock mode

  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return false;

  try {
    const base = supabaseUrl.replace(/\/+$/, "");
    const userRes = await fetch(`${base}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: authHeader },
    });
    if (!userRes.ok) return false;
    const userData = (await userRes.json()) as { id?: string; email?: string };
    const cleanEmail = (userData?.email || "").trim().toLowerCase();
    if (!userData?.id || !cleanEmail) return false;
    if (cleanEmail === ADMIN_EMAIL) return true;

    const profRes = await fetch(
      `${base}/rest/v1/profiles?id=eq.${encodeURIComponent(userData.id)}&select=role`,
      { headers: { apikey: anonKey, Authorization: authHeader } },
    );
    if (!profRes.ok) return false;
    const rows = (await profRes.json()) as { role?: string }[];
    return rows?.[0]?.role === "admin";
  } catch {
    return false;
  }
}

async function fetchEmailVaultSecrets(): Promise<EmailVaultSecrets> {
  const supabaseUrl = process.env?.SUPABASE_URL || process.env?.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env?.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return {};

  try {
    const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/private_settings?key=eq.email_secrets&select=content`;
    const res = await fetch(endpoint, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    });
    if (!res.ok) return {};
    const rows = (await res.json()) as { content?: EmailVaultSecrets }[];
    return rows?.[0]?.content || {};
  } catch {
    return {};
  }
}

async function fetchPublicEmailContactConfig(): Promise<PublicContactEmailConfig> {
  const supabaseUrl = process.env?.SUPABASE_URL || process.env?.VITE_SUPABASE_URL;
  const anonKey = process.env?.SUPABASE_ANON_KEY || process.env?.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) return {};

  try {
    const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/homepage_content?key=eq.contact_settings&select=content`;
    const res = await fetch(endpoint, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    });
    if (!res.ok) return {};
    const rows = (await res.json()) as { content?: PublicContactEmailConfig }[];
    return rows?.[0]?.content || {};
  } catch {
    return {};
  }
}

async function handleEmailAlertRequest(request: Request): Promise<Response> {
  try {
    const payload = (await request.json().catch(() => null)) as {
      to?: string;
      fromEmail?: string;
      resendApiKey?: string;
      brevoApiKey?: string;
      webhookUrl?: string;
      subject?: string;
      html?: string;
      text?: string;
      eventType?: string;
      order?: Record<string, unknown>;
      items?: unknown[];
      customerWhatsappUrl?: string | null;
    } | null;

    if (!payload || !payload.subject || (!payload.html && !payload.text)) {
      return Response.json(
        { ok: false, error: "Missing email subject or content payload" },
        { status: 400 },
      );
    }

    const [vaultSecrets, publicConfig, dotEnv] = await Promise.all([
      fetchEmailVaultSecrets(),
      fetchPublicEmailContactConfig(),
      readLocalDotEnv(),
    ]);

    const getEnv = (key: string): string =>
      String(process.env?.[key] || dotEnv[key] || "").trim();

    const isCustomerBill = payload.eventType === "customer_bill";
    if (isCustomerBill) {
      const authorizedAdmin = await verifyAdminAccessToken(request);
      if (!authorizedAdmin) {
        return Response.json(
          { ok: false, error: "Admin authentication required to email customer bills." },
          { status: 403 },
        );
      }
    } else if (publicConfig.emailNotificationsEnabled === false && !payload.to) {
      return Response.json({ ok: false, error: "Order email notifications are disabled." });
    }

    const adminAlertEmail = String(
      getEnv("ORDER_NOTIFICATION_EMAIL") ||
        publicConfig.notificationEmail ||
        publicConfig.email ||
        COMPANY_DETAILS.supportEmail,
    ).trim();

    const recipientEmail = isCustomerBill
      ? String(payload.to || payload.order?.email || "").trim()
      : String(payload.to || adminAlertEmail).trim();

    if (!recipientEmail) {
      return Response.json({ ok: false, error: "Recipient email is missing." }, { status: 400 });
    }

    const senderEmail = String(
      payload.fromEmail ||
        getEnv("ORDER_EMAIL_FROM") ||
        publicConfig.emailSenderAddress ||
        "",
    ).trim();

    const resendKey = String(
      payload.resendApiKey || getEnv("RESEND_API_KEY") || vaultSecrets.resendApiKey || "",
    ).trim();

    const brevoKey = String(
      payload.brevoApiKey || getEnv("BREVO_API_KEY") || vaultSecrets.brevoApiKey || "",
    ).trim();

    const webhookUrl = String(
      payload.webhookUrl ||
        getEnv("ORDER_EMAIL_WEBHOOK_URL") ||
        vaultSecrets.emailWebhookUrl ||
        "",
    ).trim();

    const webhookSecret = getEnv("ORDER_EMAIL_WEBHOOK_SECRET") || "root-mailer-2026";

    const customerReplyEmail =
      typeof payload.order?.email === "string" ? payload.order.email.trim() : "";

    const errors: string[] = [];

    // 1. Custom Email Webhook / Free Google Apps Script Gmail Mailer
    if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: { "content-type": "application/json" },
          redirect: "follow",
          body: JSON.stringify({
            secret: webhookSecret,
            to: recipientEmail,
            from: senderEmail || recipientEmail,
            replyTo: customerReplyEmail || recipientEmail,
            subject: payload.subject,
            html: payload.html,
            text: payload.text,
            eventType: payload.eventType || "order_updated",
            order: payload.order || null,
            items: payload.items || [],
            customerWhatsappUrl: payload.customerWhatsappUrl || null,
          }),
          signal: controller.signal,
        });
        const responseText = await res.text().catch(() => "");
        const trimmedBody = responseText.trim();
        let parsedJson: { ok?: boolean; error?: string } | null = null;
        if (trimmedBody.startsWith("{")) {
          try {
            parsedJson = JSON.parse(trimmedBody) as { ok?: boolean; error?: string };
          } catch {
            parsedJson = null;
          }
        }

        const isHtmlLoginOrError =
          res.url.includes("accounts.google.com") ||
          trimmedBody.startsWith("<!DOCTYPE") ||
          trimmedBody.startsWith("<html");

        if (res.ok && !isHtmlLoginOrError && (!parsedJson || parsedJson.ok !== false)) {
          return Response.json({ ok: true, provider: "webhook", to: recipientEmail });
        }

        if (res.url.includes("accounts.google.com") || isHtmlLoginOrError) {
          errors.push(
            "Webhook returned HTML/login page instead of JSON (ensure Google Apps Script Web App 'Who has access' is set to 'Anyone').",
          );
        } else if (parsedJson?.error) {
          errors.push(`Webhook error: ${parsedJson.error}`);
        } else {
          errors.push(`Webhook HTTP ${res.status}`);
        }
      } catch (err) {
        errors.push(`Webhook error: ${err instanceof Error ? err.message : "unknown"}`);
      } finally {
        clearTimeout(timer);
      }
    }

    // 2. Resend REST API (Free tier: 100 emails/day)
    if (resendKey && recipientEmail) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: senderEmail || `${COMPANY_DETAILS.brandName} Orders <onboarding@resend.dev>`,
            to: [recipientEmail],
            ...(customerReplyEmail ? { reply_to: customerReplyEmail } : {}),
            subject: payload.subject,
            html: payload.html,
            text: payload.text,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          return Response.json({ ok: true, provider: "resend", to: recipientEmail });
        }
        const errBody = await res.text().catch(() => "");
        errors.push(`Resend HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 140)}` : ""}`);
      } catch (err) {
        errors.push(`Resend error: ${err instanceof Error ? err.message : "unknown"}`);
      } finally {
        clearTimeout(timer);
      }
    }

    // 3. Brevo REST API (Free tier: 300 emails/day, works with verified Gmail)
    if (brevoKey && recipientEmail) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "api-key": brevoKey,
          },
          body: JSON.stringify({
            sender: {
              name: `${COMPANY_DETAILS.brandName} Orders`,
              email: senderEmail || recipientEmail,
            },
            to: [{ email: recipientEmail }],
            ...(customerReplyEmail ? { replyTo: { email: customerReplyEmail } } : {}),
            subject: payload.subject,
            htmlContent: payload.html,
            textContent: payload.text,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          return Response.json({ ok: true, provider: "brevo", to: recipientEmail });
        }
        const errBody = await res.text().catch(() => "");
        errors.push(`Brevo HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 140)}` : ""}`);
      } catch (err) {
        errors.push(`Brevo error: ${err instanceof Error ? err.message : "unknown"}`);
      } finally {
        clearTimeout(timer);
      }
    }

    return Response.json(
      {
        ok: false,
        error:
          errors.join("; ") ||
          "No email provider configured (set Resend API Key, Brevo API Key, or Email Webhook in Admin -> Contact & Settings).",
      },
      { status: errors.length > 0 ? 502 : 200 },
    );
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Server email alert failure" },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/order-email-alert")({
  server: {
    handlers: {
      GET: () => Response.json({ ok: true, service: "order-email-alert" }),
      POST: async ({ request }) => handleEmailAlertRequest(request),
    },
  },
});
