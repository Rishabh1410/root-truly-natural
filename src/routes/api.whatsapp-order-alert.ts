import { createFileRoute } from "@tanstack/react-router";
import {
  isSameOriginApiRequest,
  isTrustedWebhookUrl,
  readLocalDotEnv,
  verifySupabaseRequestAuth,
} from "@/lib/httpSecurity";

interface WhatsappVaultSecrets {
  whatsappCallmebotKey?: string;
  whatsappWebhookUrl?: string;
}

async function fetchServerWhatsappSecrets(
  dotEnv: Record<string, string>,
): Promise<WhatsappVaultSecrets> {
  const supabaseUrl = (
    process.env?.SUPABASE_URL ||
    process.env?.VITE_SUPABASE_URL ||
    dotEnv.SUPABASE_URL ||
    dotEnv.VITE_SUPABASE_URL ||
    ""
  ).trim();
  const serviceRoleKey = (
    process.env?.SUPABASE_SERVICE_ROLE_KEY ||
    dotEnv.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  ).trim();
  if (!supabaseUrl || !serviceRoleKey) return {};

  try {
    const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/private_settings?key=eq.whatsapp_secrets&select=content`;
    const res = await fetch(endpoint, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    });
    if (!res.ok) return {};
    const rows = (await res.json()) as { content?: WhatsappVaultSecrets }[];
    return rows?.[0]?.content || {};
  } catch {
    return {};
  }
}

export async function handleWhatsappAlertRequest(request: Request): Promise<Response> {
  try {
    if (!isSameOriginApiRequest(request)) {
      return Response.json(
        { ok: false, error: "Cross-site requests are not allowed." },
        { status: 403 },
      );
    }

    const dotEnv = await readLocalDotEnv();
    const auth = await verifySupabaseRequestAuth(request, dotEnv);
    if (!auth.valid || !auth.isAdmin) {
      return Response.json(
        { ok: false, error: "Admin authentication required." },
        { status: 403 },
      );
    }

    const payload = (await request.json().catch(() => null)) as {
      phone?: string;
      message?: string;
      order?: Record<string, unknown>;
      items?: unknown[];
    } | null;

    if (!payload || !payload.message || String(payload.message).length > 5000) {
      return Response.json({ ok: false, error: "Invalid order message payload" }, { status: 400 });
    }

    const vaultSecrets = await fetchServerWhatsappSecrets(dotEnv);
    const phone = String(
      payload.phone || process.env?.WHATSAPP_ADMIN_PHONE || dotEnv.WHATSAPP_ADMIN_PHONE || "",
    ).replace(/\D/g, "");
    const apiKey = String(
      process.env?.CALLMEBOT_API_KEY ||
        dotEnv.CALLMEBOT_API_KEY ||
        vaultSecrets.whatsappCallmebotKey ||
        "",
    ).trim();
    const webhookUrl = String(
      process.env?.WHATSAPP_WEBHOOK_URL ||
        dotEnv.WHATSAPP_WEBHOOK_URL ||
        vaultSecrets.whatsappWebhookUrl ||
        "",
    ).trim();

    const channels: string[] = [];
    const errors: string[] = [];

    if (webhookUrl) {
      if (!isTrustedWebhookUrl(webhookUrl)) {
        errors.push("Configured WhatsApp webhook URL failed HTTPS security validation.");
      } else {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        try {
          const res = await fetch(webhookUrl, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              event: "order.created",
              targetNumber: phone,
              message: payload.message,
              order: payload.order || null,
              items: payload.items || [],
              timestamp: new Date().toISOString(),
            }),
            signal: controller.signal,
          });
          if (res.ok) {
            channels.push("webhook");
          } else {
            errors.push(`Webhook HTTP ${res.status}`);
          }
        } catch (err) {
          errors.push(`Webhook error: ${err instanceof Error ? err.message : "unknown"}`);
        } finally {
          clearTimeout(timer);
        }
      }
    }

    if (phone && apiKey) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      try {
        const endpoint = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(payload.message)}&apikey=${encodeURIComponent(apiKey)}`;
        const res = await fetch(endpoint, { signal: controller.signal });
        if (res.ok) {
          channels.push("callmebot");
        } else {
          errors.push(`CallMeBot HTTP ${res.status}`);
        }
      } catch (err) {
        errors.push(`CallMeBot error: ${err instanceof Error ? err.message : "unknown"}`);
      } finally {
        clearTimeout(timer);
      }
    }

    if (channels.length === 0) {
      return Response.json(
        {
          ok: false,
          channels,
          error:
            errors.join("; ") ||
            "No automated WhatsApp webhook or CallMeBot API key configured; client wa.me link active.",
        },
        { status: errors.length > 0 ? 502 : 200 },
      );
    }

    return Response.json({ ok: true, channels });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Server alert failure" },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/whatsapp-order-alert")({
  server: {
    handlers: {
      GET: () => Response.json({ ok: true, service: "whatsapp-order-alert" }),
      POST: async ({ request }) => handleWhatsappAlertRequest(request),
    },
  },
});
