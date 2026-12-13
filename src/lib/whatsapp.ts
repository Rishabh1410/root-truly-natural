import { ContactSettings, Order } from "@/types";
import { supabase } from "@/lib/supabase";

export interface WhatsappOrderItemInput {
  name?: string;
  productSlug?: string;
  qty: number;
  price: number;
}

/** Normalize an arbitrary phone string into digits suitable for wa.me and WhatsApp bots. */
export function normalizeWhatsappNumber(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const trimmed = digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : digits;
  if (trimmed.length === 10) {
    return `91${trimmed}`;
  }
  return trimmed.length >= 8 ? trimmed : "";
}

/** Shared WhatsApp order message formatter used by both wa.me handoff links and server push alerts. */
export function formatOrderWhatsappMessage(
  order: Partial<Order> | null | undefined,
  items: WhatsappOrderItemInput[] | null | undefined,
): string {
  const safeOrder = order ?? {};
  const safeItems = Array.isArray(items) ? items : [];
  const itemLines = safeItems.map((item, idx) => {
    const label = item?.name || item?.productSlug || "Product";
    const qty = Number(item?.qty || 1);
    const price = Number(item?.price || 0);
    return `${idx + 1}. ${label} x${qty} — ₹${(price * qty).toLocaleString("en-IN")}`;
  });

  const shortRef = String(safeOrder.id || "ORDER").slice(0, 8).toUpperCase();
  const paymentLabel =
    safeOrder.paymentMethod === "cod"
      ? "WHATSAPP PAYMENT"
      : String(safeOrder.paymentMethod || "whatsapp").toUpperCase();
  const paymentStatus = String(safeOrder.paymentStatus || "pending").toUpperCase();
  const discount = Number(safeOrder.discountAmount ?? 0);
  const totalAmount = Number(safeOrder.totalAmount ?? 0);

  return [
    `*New Order — Root (Truly Natural)*`,
    `Order Ref: #${shortRef}`,
    `Customer: ${safeOrder.fullName || "Customer"}`,
    `Phone: ${safeOrder.phone || "Not provided"}`,
    `Email: ${safeOrder.email || "Not provided"}`,
    `Delivery Address: ${safeOrder.address || ""}, ${safeOrder.city || ""}${safeOrder.state ? `, ${safeOrder.state}` : ""} - ${safeOrder.postalCode || ""}`,
    ``,
    `*Items:*`,
    ...(itemLines.length > 0 ? itemLines : ["See order dashboard for items"]),
    ``,
    ...(safeOrder.couponCode && discount > 0
      ? [`Coupon (${safeOrder.couponCode}): -₹${discount.toLocaleString("en-IN")}`]
      : []),
    `Payment: ${paymentLabel} (${paymentStatus})`,
    `*Total Amount: ₹${totalAmount.toLocaleString("en-IN")}*`,
  ].join("\n");
}

/** Build a pre-filled WhatsApp order notification URL targeting the store admin's number. */
export function buildOrderWhatsappUrl(
  adminWhatsapp: string | undefined | null,
  order: Partial<Order> | null | undefined,
  items: WhatsappOrderItemInput[] | null | undefined,
): string | null {
  const digits = normalizeWhatsappNumber(adminWhatsapp);
  if (!digits) return null;
  const text = formatOrderWhatsappMessage(order, items);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Build a direct WhatsApp message URL to update a customer about their order status. */
export function buildCustomerWhatsappUrl(
  customerPhone: string | undefined | null,
  order: Partial<Order> | null | undefined,
): string | null {
  const digits = normalizeWhatsappNumber(customerPhone);
  if (!digits || !order) return null;

  const shortRef = String(order.id || "ORDER").slice(0, 8).toUpperCase();
  const statusLabel = String(order.status || "pending")
    .replace(/_/g, " ")
    .toUpperCase();
  const totalAmount = Number(order.totalAmount ?? 0);
  const paymentMethod =
    order.paymentMethod === "cod"
      ? "WHATSAPP PAY"
      : String(order.paymentMethod || "whatsapp").toUpperCase();

  const lines = [
    `Hello ${order.fullName || "Customer"},`,
    `Update on your Root — Truly Natural order *#${shortRef}* (${statusLabel}):`,
    ...(order.trackingNumber
      ? [`Tracking: ${order.trackingNumber}${order.carrier ? ` via ${order.carrier}` : ""}`]
      : []),
    `Total: ₹${totalAmount.toLocaleString("en-IN")} (${paymentMethod})`,
    `Thank you for choosing Root.`,
  ];

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** Send an automated background WhatsApp/Webhook order notification through the app server route. */
export async function dispatchServerWhatsappAlert(
  order: Partial<Order>,
  items: WhatsappOrderItemInput[],
  settings: ContactSettings | null | undefined,
): Promise<{ sent: boolean; channels: string[]; error?: string }> {
  if (typeof window === "undefined" || !settings?.whatsappOrdersEnabled) {
    return { sent: false, channels: [] };
  }

  const digits = normalizeWhatsappNumber(settings.whatsappNumber);
  if (!digits && !settings.whatsappWebhookUrl?.trim()) {
    return { sent: false, channels: [] };
  }

  try {
    let accessToken = "";
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      accessToken = typeof session?.access_token === "string" ? session.access_token : "";
    } catch {
      accessToken = "";
    }

    const headers: Record<string, string> = { "content-type": "application/json" };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const res = await fetch("/api/whatsapp-order-alert", {
      method: "POST",
      headers,
      body: JSON.stringify({
        phone: digits,
        message: formatOrderWhatsappMessage(order, items),
        order,
        items,
      }),
    });
    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; channels?: string[]; error?: string }
      | null;
    if (!res.ok || !data?.ok) {
      return { sent: false, channels: data?.channels || [], error: data?.error || "Dispatch failed" };
    }
    return { sent: true, channels: data.channels || [] };
  } catch (err) {
    return {
      sent: false,
      channels: [],
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
