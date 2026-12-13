import { Order } from "@/types";
import { COMPANY_DETAILS } from "@/lib/constants";
import { ASSETS } from "@/data/products";
import { useContactSettings } from "@/hooks/useContactSettings";
import { Printer } from "lucide-react";

export interface InvoiceItem {
  slug: string;
  name: string;
  tagline?: string;
  size?: string;
  price: number;
  qty: number;
}

interface OrderInvoiceViewProps {
  order: Order;
  items?: InvoiceItem[];
}

export function OrderInvoiceView({ order, items }: OrderInvoiceViewProps) {
  const settings = useContactSettings();
  const brandLabel = (settings.brandName || COMPANY_DETAILS.brandName).toUpperCase();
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

  const subtotal =
    order.subtotal ?? displayItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = order.discountAmount ?? 0;
  const taxableBase = Math.max(0, subtotal - discountAmount);
  const shippingAmount =
    order.shippingCost ?? Math.max(0, order.totalAmount - taxableBase);
  const paymentLabel =
    order.paymentMethod === "upi"
      ? "UPI (DIGITAL)"
      : order.paymentMethod === "card"
        ? "PREPAID (CARD)"
        : "WHATSAPP PAYMENT";

  return (
    <div
      role="region"
      aria-label="Order Invoice Document"
      className="bg-white text-neutral-900 p-5 sm:p-8 md:p-12 border border-neutral-300 space-y-6 sm:space-y-8 animate-fade-in shadow-lg font-sans"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-neutral-200 pb-6 sm:pb-8">
        <div>
          <img src={ASSETS.logoDark} alt={brandLabel} className="h-12 sm:h-14 w-auto mb-2 object-contain" />
          <h2 className="font-semibold text-xl tracking-wide uppercase font-mono text-emerald">
            {brandLabel}.
          </h2>
          <p className="text-xs text-neutral-500 mt-1">{COMPANY_DETAILS.legalName}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-sm font-mono uppercase tracking-wider font-semibold text-neutral-800">
            ORDER INVOICE
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Invoice #: {order.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-neutral-500">
            Date: {new Date(order.createdAt).toLocaleDateString("en-IN")}
          </p>
          <p className="text-xs text-neutral-500">Payment: {paymentLabel}</p>
        </div>
      </div>

      {/* Addresses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs border-b border-neutral-200 pb-8">
        <div>
          <p className="font-semibold text-neutral-700 uppercase tracking-wider text-[10px] mb-2">
            Billed & Shipped To:
          </p>
          <p className="font-semibold text-neutral-900 text-sm">{order.fullName}</p>
          <p className="text-neutral-600 mt-1">{order.address}</p>
          <p className="text-neutral-600">
            {order.city} - {order.postalCode}
          </p>
          {order.phone && <p className="text-neutral-600 mt-2">Phone: {order.phone}</p>}
          {order.email && <p className="text-neutral-600">Email: {order.email}</p>}
        </div>
        <div className="md:text-right">
          <p className="font-semibold text-neutral-700 uppercase tracking-wider text-[10px] mb-2">
            Fulfillment Facility:
          </p>
          <p className="font-semibold text-neutral-900">{COMPANY_DETAILS.facilityName}</p>
          <p className="text-neutral-600 mt-1">{COMPANY_DETAILS.facilityAddress}</p>
          <p className="text-neutral-600">{COMPANY_DETAILS.facilityCity}</p>
          {order.carrier && <p className="text-neutral-600 mt-2">Carrier: {order.carrier}</p>}
          {order.trackingNumber && (
            <p className="text-neutral-600">Tracking AWB: {order.trackingNumber}</p>
          )}
        </div>
      </div>

      {/* Itemized Table */}
      <div className="space-y-4 overflow-x-auto">
        <table className="w-full min-w-[440px] text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-neutral-300 text-[10px] uppercase tracking-wider text-neutral-500 font-medium">
              <th className="py-2.5">Botanical Formulation</th>
              <th className="py-2.5 text-center">Qty</th>
              <th className="py-2.5 text-right">Unit Price</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {displayItems.map((item) => (
              <tr key={item.slug} className="text-neutral-800">
                <td className="py-3">
                  <p className="font-medium text-neutral-900">{item.name}</p>
                  <p className="text-[10px] text-neutral-400 italic">
                    {item.tagline} {item.size ? `(${item.size})` : ""}
                  </p>
                </td>
                <td className="py-3 text-center">{item.qty}</td>
                <td className="py-3 text-right">₹{item.price.toLocaleString("en-IN")}</td>
                <td className="py-3 text-right">
                  ₹{(item.price * item.qty).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Summary */}
      <div className="border-t border-neutral-300 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-neutral-50 p-4 border border-neutral-200 text-[10px] text-neutral-500 space-y-1.5 h-fit">
          <p className="font-semibold uppercase text-neutral-700 tracking-wider">
            Billing &amp; Shipping Notes:
          </p>
          <p>
            This invoice is system-generated and summarizes your product total and delivery
            charges cleanly without extra tax surcharges.
          </p>
        </div>

        <div className="space-y-2 text-xs text-neutral-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
              <span>- ₹{discountAmount.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>
              {shippingAmount === 0
                ? "Complimentary"
                : `₹${shippingAmount.toLocaleString("en-IN")}`}
            </span>
          </div>
          <div className="border-t border-neutral-300 pt-2 flex justify-between font-bold text-sm text-neutral-900">
            <span>Total Settled</span>
            <span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Print Action */}
      <div className="text-right pt-4">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] uppercase tracking-widest font-semibold transition-colors"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Invoice</span>
        </button>
      </div>
    </div>
  );
}
