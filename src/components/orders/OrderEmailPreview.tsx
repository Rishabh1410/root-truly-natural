import { Order } from "@/types";
import { COMPANY_DETAILS } from "@/lib/constants";
import { Mail, CheckCircle, Truck, ExternalLink } from "lucide-react";
import { normalizeTrackingUrl } from "@/lib/tracking";
import { InvoiceItem } from "./OrderInvoiceView";

interface OrderEmailPreviewProps {
  order: Order;
  items?: InvoiceItem[];
}

export function OrderEmailPreview({ order, items }: OrderEmailPreviewProps) {
  const isPaymentDone =
    order.paymentStatus === "collected" || order.paymentStatus === "completed";
  const activeTrackingUrl = isPaymentDone ? normalizeTrackingUrl(order.trackingUrl) : "";
  const displayItems: InvoiceItem[] =
    items && items.length > 0
      ? items
      : (order.items || []).map((i) => ({
          slug: i.productSlug,
          name: i.productSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          tagline: "Botanical formulation",
          size: "Standard",
          price: i.price,
          qty: i.qty,
        }));

  return (
    <div
      role="region"
      aria-label="Email Confirmation Simulation"
      className="bg-charcoal border border-hairline p-6 md:p-8 space-y-6 text-xs text-bone/70 animate-fade-in"
    >
      <div className="flex items-center gap-2 border-b border-hairline pb-4 text-[10px] text-bone/50">
        <Mail className="w-4 h-4 text-emerald" />
        <span>
          Simulated Dispatch to:{" "}
          <strong className="text-bone">{order.email || "recipient@domain.com"}</strong>
        </span>
      </div>

      <div className="bg-ink p-6 border border-hairline/60 space-y-4 max-w-xl mx-auto">
        <div className="flex items-center justify-between border-b border-hairline/30 pb-4">
          <p className="font-display text-xl text-bone tracking-wide">
            {COMPANY_DETAILS.brandName}.
          </p>
          <span className="text-[10px] uppercase font-mono text-emerald flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Order Secured
          </span>
        </div>

        <p className="text-bone text-sm">Hello, {order.fullName},</p>
        <p className="leading-relaxed">
          Your botanical compounding has begun at our Alibag reserve facility. Your small-batch
          formulations are carefully packed with clean, biodegradable insulation.
        </p>

        <div className="bg-charcoal p-4 border border-hairline/30 space-y-2 font-mono text-[11px]">
          <div className="flex justify-between">
            <span className="text-bone/50">Order Identifier:</span>
            <span className="text-bone font-medium">#{order.id.slice(0, 8).toUpperCase()}</span>
          </div>
          {isPaymentDone && order.trackingNumber ? (
            <div className="flex justify-between">
              <span className="text-bone/50">Tracking Number:</span>
              <span className="text-emerald font-medium">{order.trackingNumber}</span>
            </div>
          ) : (
            <div className="flex justify-between">
              <span className="text-bone/50">Tracking Number:</span>
              <span className="text-amber-400">Activates after payment done</span>
            </div>
          )}
          {isPaymentDone && activeTrackingUrl && (
            <div className="pt-2 flex justify-end">
              <a
                href={activeTrackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald text-bone text-[10px] tracking-widest uppercase font-semibold"
              >
                <span>Track Order</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
          {order.carrier && (
            <div className="flex justify-between">
              <span className="text-bone/50">Logistics Partner:</span>
              <span className="text-bone">{order.carrier}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-bone/50">Payment Method:</span>
            <span className="text-bone uppercase">
              {order.paymentMethod === "upi"
                ? "UPI"
                : order.paymentMethod === "card"
                  ? "Card"
                  : "WhatsApp Payment"}
            </span>
          </div>
          <div className="flex justify-between border-t border-hairline/30 pt-2 text-bone font-semibold">
            <span>
              {order.paymentStatus === "collected" || order.paymentStatus === "completed"
                ? "Total Paid:"
                : "Amount Due:"}
            </span>
            <span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-hairline/20">
          <p className="eyebrow text-[9px] text-bone/50">Reserved Formulations:</p>
          <ul className="space-y-1.5 text-[11px]">
            {displayItems.map((item) => (
              <li key={item.slug} className="flex justify-between text-bone/80">
                <span>
                  {item.name} × {item.qty}
                </span>
                <span>₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[10px] text-bone/45 leading-relaxed pt-2">
          Questions regarding botanical integrity or application instructions? Reach our sincere
          care team anytime at {COMPANY_DETAILS.supportEmail}.
        </p>
      </div>
    </div>
  );
}
