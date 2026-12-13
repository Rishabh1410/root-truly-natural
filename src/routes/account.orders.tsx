import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect, useMemo } from "react";
import { orderRepository } from "@/repositories/orderRepository";
import { shopService } from "@/services/shopService";
import { Order, Product } from "@/types";
import { showToast } from "@/lib/toast";
import { STATES } from "@/lib/constants";
import { OrderInvoiceView, OrderEmailPreview, OrderReturnModal } from "@/components/orders";
import { normalizeTrackingUrl } from "@/lib/tracking";
import {
  Truck,
  ExternalLink,
  FileText,
  Mail,
  Phone,
  ArrowLeft,
  AlertCircle,
  Undo2,
  Trash2,
  Printer,
  Clock,
  Coins,
  Package,
  RotateCcw,
  Check,
  Loader2,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Search,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

export const Route = createFileRoute("/account/orders")({
  head: () => ({
    meta: [
      { title: "Your Orders — Root" },
      { name: "description", content: "Review your recent and historical orders with Root." },
    ],
  }),
  component: Orders,
});

function Orders() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Active Selected Order for Details View
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Guest lookup fields
  const [guestOrderId, setGuestOrderId] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestOrderFound, setGuestOrderFound] = useState<Order | null>(null);
  const [guestSearched, setGuestSearched] = useState(false);

  // Cancellation, Return and Interactive simulation state triggers
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [showReturnForm, setShowReturnForm] = useState(false);

  // Post-purchase modular previews inside the active order details card
  const [viewingInvoice, setViewingInvoice] = useState(false);
  const [viewingEmailPreview, setViewingEmailPreview] = useState(false);

  // Load orders and catalog products
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const prodList = await shopService.getProducts();
      setProducts(prodList);

      // Even if guest, let's load all orders from local storage cache to display guest orders placed in this session!
      const userId = user ? user.id : null;
      const history = await orderRepository.getOrdersByUserId(userId);
      setOrders(history);
    } catch (e) {
      console.error("Failed to load orders history:", e);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Handle Guest Lookup
  const handleGuestLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestOrderId.trim()) {
      showToast.error("Order ID required", "Please enter your unique order code.");
      return;
    }

    setGuestSearched(true);
    const idClean = guestOrderId.trim().toLowerCase();
    const emailClean = guestEmail.trim().toLowerCase();

    const order = await orderRepository.getOrderById(idClean);
    if (order && (!emailClean || order.email.toLowerCase() === emailClean)) {
      setGuestOrderFound(order);
      setSelectedOrder(order);
      showToast.success("Order secured", "Found guest reservation in Root archives.");
    } else {
      setGuestOrderFound(null);
      showToast.error("Not found", "No matching compound record exists for that reference.");
    }
  };

  // Cancel Order action (customer can cancel pending/processing orders)
  const handleCancelOrder = async (orderId: string) => {
    const updates: Partial<Order> = {
      status: "cancelled",
      refundStatus: "processed",
      refundAmount: selectedOrder?.totalAmount,
      trackingTimeline: [
        ...(selectedOrder?.trackingTimeline || []),
        {
          status: "Cancelled",
          date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          description: "Reservation cancelled. Settle refund processed to source account.",
        },
      ],
    };

    const updated = await orderRepository.updateOrder(orderId, updates);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSelectedOrder(updated);
      setConfirmCancelId(null);
      showToast.success(
        "Order Cancelled",
        "Your formulation reservation has been cancelled. Refund settled.",
      );
    }
  };

  // Helper calculation for individual order items
  const getOrderRowItems = (order: Order) => {
    return (order.items || []).map((item) => {
      const product = products.find((p) => p.slug === item.productSlug);
      return {
        ...item,
        product,
      };
    });
  };

  if (authLoading) {
    return (
      <div className="bg-charcoal p-10 lg:p-14 flex items-center justify-center min-h-[300px]">
        <div className="text-center flex flex-col items-center">
          <Loader2 className="animate-spin text-bone/45 w-8 h-8 mb-4" />
          <p className="eyebrow animate-pulse">Checking credentials...</p>
        </div>
      </div>
    );
  }

  // --- SUBVIEW: Detailed order dashboard view ---
  if (selectedOrder) {
    const itemRows = getOrderRowItems(selectedOrder);
    const subtotalValue =
      selectedOrder.subtotal ?? itemRows.reduce((sum, row) => sum + row.price * row.qty, 0);
    const discountValue = selectedOrder.discountAmount ?? 0;
    const taxableBase = Math.max(0, subtotalValue - discountValue);
    const shippingFee =
      selectedOrder.shippingCost ?? Math.max(0, selectedOrder.totalAmount - taxableBase);

    const isPaymentDone =
      selectedOrder.paymentStatus === "collected" || selectedOrder.paymentStatus === "completed";
    const activeTrackingUrl = isPaymentDone
      ? normalizeTrackingUrl(selectedOrder.trackingUrl)
      : "";

    return (
      <div className="bg-charcoal p-5 sm:p-10 lg:p-14 space-y-8 animate-fade-in relative">
        {/* Back and Breadcrumbs */}
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-hairline pb-6">
          <button
            type="button"
            onClick={() => {
              setSelectedOrder(null);
              setViewingInvoice(false);
              setViewingEmailPreview(false);
              setShowReturnForm(false);
            }}
            className="flex items-center gap-2 text-bone/55 hover:text-bone text-[10px] tracking-widest uppercase transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Orders List</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-mono tracking-widest uppercase text-bone/55 bg-ink/55 px-3 py-1 border border-hairline/50">
              REF ID: {selectedOrder.id.slice(0, 8).toUpperCase()}
            </span>
            <span
              className={`text-[9px] font-mono tracking-widest uppercase px-3 py-1 border ${
                isPaymentDone
                  ? "text-emerald bg-emerald/10 border-emerald/30"
                  : "text-amber-400 bg-amber-500/10 border-amber-500/30"
              }`}
            >
              {isPaymentDone && selectedOrder.trackingNumber
                ? `Tracking: ${selectedOrder.trackingNumber}`
                : "Tracking: Pending Payment"}
            </span>
          </div>
        </div>

        {/* Header Block */}
        <div className="space-y-2">
          <p className="eyebrow text-bone/45">Compound Summary</p>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h2 className="font-display text-3xl text-bone">Order Details</h2>
            <p className="text-xs text-bone/50 font-mono">
              Placed on{" "}
              {new Date(selectedOrder.createdAt).toLocaleDateString("en-IN", {
                hour: "numeric",
                minute: "numeric",
                hour12: true,
              })}
            </p>
          </div>
        </div>

        {/* 1. ORDER STATUS TIMELINE */}
        <div className="bg-ink/30 border border-hairline p-6 space-y-4">
          <p className="eyebrow text-bone/45">Fulfillment Phase</p>

          {/* Timeline Visual Progress Indicator */}
          <div className="relative pt-2 pb-6">
            <div className="absolute left-1.5 top-5 bottom-5 w-0.5 bg-hairline md:left-5 md:right-5 md:top-1.5 md:bottom-auto md:w-full md:h-0.5" />

            <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6 md:gap-4 pl-8 md:pl-0">
              {/* Point: Pending */}
              <TimelinePoint
                label="Confirmed"
                active={["pending", "processing", "shipped", "delivered"].includes(
                  selectedOrder.status,
                )}
                current={selectedOrder.status === "pending"}
              />

              {/* Point: Processing */}
              <TimelinePoint
                label="Lab Compound"
                active={["processing", "shipped", "delivered"].includes(selectedOrder.status)}
                current={selectedOrder.status === "processing"}
              />

              {/* Point: Shipped */}
              <TimelinePoint
                label="In Transit"
                active={["shipped", "delivered"].includes(selectedOrder.status)}
                current={selectedOrder.status === "shipped"}
              />

              {/* Point: Delivered */}
              <TimelinePoint
                label="Ritual Active"
                active={selectedOrder.status === "delivered"}
                current={selectedOrder.status === "delivered"}
              />

              {/* Cancelled State Overlay (only if status is cancelled) */}
              {selectedOrder.status === "cancelled" && (
                <div className="bg-red-500/15 border border-red-500/30 text-red-400 p-2 text-[10px] tracking-widest font-mono uppercase text-center w-full mt-2">
                  Order Cancelled
                </div>
              )}

              {/* Return State Overlay */}
              {selectedOrder.status === "return_requested" && (
                <div className="bg-amber-500/15 border border-amber-500/30 text-amber-400 p-2 text-[10px] tracking-widest font-mono uppercase text-center w-full mt-2">
                  Return Requested
                </div>
              )}

              {selectedOrder.status === "returned" && (
                <div className="bg-blue-500/15 border border-blue-500/30 text-blue-400 p-2 text-[10px] tracking-widest font-mono uppercase text-center w-full mt-2">
                  Returned Back
                </div>
              )}

              {selectedOrder.status === "refunded" && (
                <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 p-2 text-[10px] tracking-widest font-mono uppercase text-center w-full mt-2">
                  Compounding Value Refunded
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. DYNAMIC REFUND STATUS TRACKER */}
        {selectedOrder.refundStatus && selectedOrder.refundStatus !== "none" && (
          <div className="bg-emerald/10 border border-emerald/30 p-6 space-y-4">
            <p className="eyebrow text-emerald flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-emerald" />
              Compounding Refund Progress Tracker
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div
                className={`p-3 border text-xs ${["requested", "approved", "processed"].includes(selectedOrder.refundStatus) ? "bg-emerald/15 border-emerald text-bone" : "border-hairline text-bone/40"}`}
              >
                <p className="font-semibold text-[10px] uppercase">1. Ticket Logged</p>
                <p className="text-[9px] text-bone/50 mt-1">Settlement requested</p>
              </div>
              <div
                className={`p-3 border text-xs ${["approved", "processed"].includes(selectedOrder.refundStatus) ? "bg-emerald/15 border-emerald text-bone" : "border-hairline text-bone/40"}`}
              >
                <p className="font-semibold text-[10px] uppercase">2. Auth Approved</p>
                <p className="text-[9px] text-bone/50 mt-1">Skincare review ok</p>
              </div>
              <div
                className={`p-3 border text-xs ${selectedOrder.refundStatus === "processed" ? "bg-emerald/15 border-emerald text-bone" : "border-hairline text-bone/40"}`}
              >
                <p className="font-semibold text-[10px] uppercase">3. Settle Credit</p>
                <p className="text-[9px] text-bone/50 mt-1">Returned to source</p>
              </div>
            </div>
          </div>
        )}

        {/* 3. TRACKING LOGISTICS EVENTS TIMELINE */}
        {(isPaymentDone ||
          ["shipped", "delivered", "return_requested", "returned", "refunded"].includes(
            selectedOrder.status,
          )) && (
          <div className="bg-ink/20 border border-hairline p-6 space-y-4">
            <p className="eyebrow text-bone/45">
              Fulfillment &amp; Shipment Tracking
            </p>
            <div className="flex flex-wrap justify-between items-center gap-3 pb-2">
              <div className="space-y-1">
                <p className="text-xs text-bone">
                  Logistics Partner:{" "}
                  <strong className="text-emerald">
                    {selectedOrder.carrier || "Standard Courier"}
                  </strong>
                </p>
                <p className="text-xs text-bone">
                  Tracking ID:{" "}
                  {isPaymentDone ? (
                    <strong className="font-mono text-emerald">
                      {selectedOrder.trackingNumber || "Assigning"}
                    </strong>
                  ) : (
                    <span className="font-mono text-amber-400">
                      Activates after payment confirmation
                    </span>
                  )}
                </p>
              </div>
              {activeTrackingUrl && (
                <a
                  href={activeTrackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald hover:bg-forest text-bone text-[10px] tracking-widest uppercase font-semibold transition-colors"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Track Order</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="hairline" />

            <ul className="space-y-4 pt-2">
              {(selectedOrder.trackingTimeline || []).map((t, idx) => (
                <li key={idx} className="flex gap-4 text-xs">
                  <span className="font-mono text-[10px] text-bone/35 shrink-0 pt-0.5">
                    {t.date}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-semibold text-bone flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                      {t.status}
                    </span>
                    <span className="text-bone/55 mt-0.5">{t.description}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 4. ITEMS GRID */}
        <div className="border-t border-hairline pt-8 space-y-4">
          <p className="eyebrow text-bone/45">Selections Ordered</p>
          <ul className="divide-y divide-hairline bg-ink/10 border-y border-hairline">
            {itemRows.map((row) => (
              <li key={row.productSlug} className="py-5 flex items-center gap-4">
                <div className="w-14 h-16 bg-charcoal overflow-hidden border border-hairline/40 shrink-0">
                  {row.product && (
                    <img
                      src={row.product.image}
                      alt={row.product.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
                <div className="flex-1 text-xs">
                  <p className="text-bone font-medium text-sm leading-tight">
                    {row.product?.name || row.productSlug}
                  </p>
                  <p className="text-bone/55 italic mt-0.5">
                    {row.product?.tagline || "Compounded formula"}
                  </p>
                  <p className="text-[10px] text-bone/40 uppercase tracking-wider mt-1.5">
                    Qty {row.qty} • Size: {row.product?.size || "50ml"}
                  </p>
                </div>
                <p className="text-bone text-xs font-mono font-medium">
                  ₹{(row.price * row.qty).toLocaleString("en-IN")}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* 5. BILLING & RECIPIENT INFORMATION */}
        <div className="grid md:grid-cols-2 gap-8 border-t border-hairline pt-8">
          <div>
            <p className="eyebrow text-bone/45 mb-2">Compounding Recipient</p>
            <div className="text-xs text-bone/70 space-y-1">
              <p className="font-semibold text-bone text-sm">{selectedOrder.fullName}</p>
              <p>{selectedOrder.address}</p>
              <p>
                {selectedOrder.city},{" "}
                {STATES.find(
                  (s) => s.code === selectedOrder.state || s.name === selectedOrder.state,
                )?.name ||
                  selectedOrder.state ||
                  "Maharashtra"}{" "}
                - {selectedOrder.postalCode}
              </p>
              <p className="pt-2 text-bone/45 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                {selectedOrder.phone}
              </p>
              <p className="text-bone/45 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {selectedOrder.email}
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow text-bone/45 mb-2">Compounding Summary</p>
            <div className="space-y-2 text-xs text-bone/70 bg-ink/10 p-4 border border-hairline/50">
              <div className="flex justify-between">
                <span>Selections subtotal</span>
                <span>₹{subtotalValue.toLocaleString("en-IN")}</span>
              </div>
              {discountValue > 0 && (
                <div className="flex justify-between text-emerald">
                  <span>Discount{selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ""}</span>
                  <span>- ₹{discountValue.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Skincare Courier Shipping</span>
                <span>{shippingFee === 0 ? "Complimentary" : `₹${shippingFee}`}</span>
              </div>
              <div className="hairline my-2" />
              <div className="flex justify-between text-bone font-medium text-sm">
                <span>Total Settled</span>
                <span className="text-emerald">
                  ₹{selectedOrder.totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 6. ACTIONS PANEL (Cancel / Return / Invoices) */}
        <div className="border-t border-hairline pt-8 flex flex-col sm:flex-row gap-4 justify-between">
          {/* Main User actions (Cancel or Return) */}
          <div className="flex flex-wrap gap-3">
            {/* CANCEL order button (Only active on pending / processing) */}
            {["pending", "processing"].includes(selectedOrder.status) && (
              <>
                {confirmCancelId !== selectedOrder.id ? (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelId(selectedOrder.id)}
                    className="flex items-center gap-2 px-5 py-3 border border-red-500/40 hover:bg-red-500/10 text-red-400 text-[10px] uppercase tracking-wider transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Cancel Order</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 border border-red-500/50 p-2 bg-red-500/5 animate-fade-in">
                    <span className="text-[10px] text-red-400 uppercase tracking-widest font-mono">
                      Confirm cancel?
                    </span>
                    <button
                      onClick={() => handleCancelOrder(selectedOrder.id)}
                      className="px-2 py-1 bg-red-500 text-bone text-[9px] uppercase tracking-widest"
                    >
                      Yes, Cancel
                    </button>
                    <button
                      onClick={() => setConfirmCancelId(null)}
                      className="px-2 py-1 border border-hairline text-bone text-[9px] uppercase tracking-widest"
                    >
                      Keep
                    </button>
                  </div>
                )}
              </>
            )}

            {/* RETURN request button (Only active on delivered status) */}
            {selectedOrder.status === "delivered" && (
              <button
                type="button"
                onClick={() => setShowReturnForm(!showReturnForm)}
                className="flex items-center gap-2 px-5 py-3 border border-amber-500/40 hover:bg-amber-500/10 text-amber-400 text-[10px] uppercase tracking-wider transition-colors"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>{showReturnForm ? "Cancel Return Request" : "Request Return Ticket"}</span>
              </button>
            )}
          </div>

          {/* Shared Action triggers (Track, Invoice, and Email Preview) */}
          <div className="flex flex-wrap gap-3">
            {activeTrackingUrl && (
              <a
                href={activeTrackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-3 bg-emerald hover:bg-forest text-bone text-[10px] uppercase tracking-widest font-semibold transition-colors"
              >
                <Truck className="w-3.5 h-3.5 shrink-0" />
                <span>Track Order</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
            <button
              type="button"
              disabled={!isPaymentDone}
              onClick={() => isPaymentDone && setViewingInvoice(!viewingInvoice)}
              title={
                isPaymentDone
                  ? "View or print invoice"
                  : "Invoice activates once Admin marks payment Done"
              }
              className={`flex items-center gap-2 px-5 py-3 border text-[10px] uppercase tracking-widest transition-colors ${
                isPaymentDone
                  ? "border-hairline hover:border-bone text-bone cursor-pointer"
                  : "border-hairline/50 bg-ink/30 text-bone/40 opacity-60 cursor-not-allowed"
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>
                {!isPaymentDone
                  ? "Invoice Active After Payment"
                  : viewingInvoice
                    ? "Hide Invoice"
                    : "Generate Invoice"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewingEmailPreview(!viewingEmailPreview)}
              className="flex items-center gap-2 px-5 py-3 border border-hairline hover:border-bone text-[10px] uppercase tracking-widest text-bone transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{viewingEmailPreview ? "Hide Email Confirmation" : "Simulate Email"}</span>
            </button>
          </div>
        </div>

        {/* 7. RETURN FORM IF TRIGGERED */}
        {showReturnForm && (
          <OrderReturnModal
            onSubmit={async (reason, details) => {
              const updates: Partial<Order> = {
                status: "return_requested",
                refundStatus: "requested",
                returnReason: reason,
                returnDetails: details,
                trackingTimeline: [
                  ...(selectedOrder.trackingTimeline || []),
                  {
                    status: "Return Requested",
                    date: new Date().toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    }),
                    description: `Return initiated. Reason: ${reason.replace(/_/g, " ")}`,
                  },
                ],
              };

              const updated = await orderRepository.updateOrder(selectedOrder.id, updates);
              if (updated) {
                setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? updated : o)));
                setSelectedOrder(updated);
                setShowReturnForm(false);
                showToast.success(
                  "Return Requested",
                  "Your return ticket has been logged. Skincare division will review botanical details.",
                );
              }
            }}
            onCancel={() => setShowReturnForm(false)}
          />
        )}

        {/* 8. MODULAR PANEL: Printable Vector Invoice */}
        {isPaymentDone && viewingInvoice && (
          <OrderInvoiceView
            order={selectedOrder}
            items={itemRows.map((r) => ({
              slug: r.productSlug,
              name: r.product?.name || r.productSlug,
              tagline: r.product?.tagline || "Compounded formulation",
              size: r.product?.size || "Standard",
              price: r.price,
              qty: r.qty,
            }))}
          />
        )}

        {/* 9. MODULAR PANEL: Email Confirmation Mockup */}
        {viewingEmailPreview && (
          <OrderEmailPreview
            order={selectedOrder}
            items={itemRows.map((r) => ({
              slug: r.productSlug,
              name: r.product?.name || r.productSlug,
              tagline: r.product?.tagline || "Compounded formulation",
              size: r.product?.size || "Standard",
              price: r.price,
              qty: r.qty,
            }))}
          />
        )}
      </div>
    );
  }

  // --- SUBVIEW: General Orders Dashboard List & Lookup ---
  return (
    <div className="bg-charcoal p-5 sm:p-10 lg:p-14 space-y-8 animate-fade-in">
      <div className="space-y-2">
        <p className="eyebrow">Dashboard overview</p>
        <h2 className="font-display text-3xl sm:text-4xl text-bone">Order Histories</h2>
        <p className="text-bone/55 text-xs max-w-lg leading-relaxed">
          Manage your compound reservations, track logistics delivery codes, initiate authorization
          return tickets, and review dynamic tax receipts.
        </p>
      </div>

      {loadingOrders ? (
        <div className="py-12 text-center">
          <Loader2 className="animate-spin text-bone/45 w-8 h-8 mx-auto mb-4" />
          <p className="eyebrow animate-pulse">Loading compounding archives...</p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* User Order List */}
          {orders.length > 0 ? (
            <div className="space-y-4">
              <p className="eyebrow text-emerald font-semibold text-[10px]">
                Your Compound Records ({orders.length})
              </p>
              <div className="divide-y divide-hairline border-y border-hairline bg-ink/15">
                {orders.map((ord) => {
                  const itList = getOrderRowItems(ord);
                  const statusColors: Record<string, string> = {
                    pending: "text-amber-400 border-amber-400/20 bg-amber-400/5",
                    processing: "text-blue-400 border-blue-400/20 bg-blue-400/5",
                    shipped: "text-indigo-400 border-indigo-400/20 bg-indigo-400/5",
                    delivered: "text-emerald border-emerald/20 bg-emerald/5",
                    cancelled: "text-red-400 border-red-500/20 bg-red-500/5",
                    return_requested: "text-orange-400 border-orange-400/20 bg-orange-400/5",
                    returned: "text-neutral-400 border-neutral-400/20 bg-neutral-400/5",
                    refunded: "text-green-400 border-green-400/20 bg-green-400/5",
                  };

                  return (
                    <div
                      key={ord.id}
                      className="py-6 px-4 hover:bg-ink/30 transition-all cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                      onClick={() => setSelectedOrder(ord)}
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-xs font-mono font-medium text-bone">
                            #{ord.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span
                            className={`text-[9px] font-mono tracking-widest font-semibold uppercase px-2 py-0.5 border ${statusColors[ord.status] || "text-bone"}`}
                          >
                            {ord.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="text-[11px] text-bone/55 italic">
                          {itList
                            .map((it) => `${it.product?.name || it.productSlug} (x${it.qty})`)
                            .join(", ")}
                        </p>
                        <p className="text-[10px] text-bone/40 font-mono">
                          Placed on {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end shrink-0">
                        <div className="text-right">
                          <p className="text-bone font-mono font-medium text-sm">
                            ₹{ord.totalAmount.toLocaleString("en-IN")}
                          </p>
                          <p className="text-[9px] text-bone/45 tracking-wider uppercase">
                            {ord.paymentStatus === "collected" || ord.paymentStatus === "completed"
                              ? `Paid${ord.trackingNumber ? ` · ${ord.trackingNumber}` : ""}`
                              : "WhatsApp Payment Due"}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-bone/45 hidden md:block" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="border border-hairline p-10 bg-ink/10 text-center space-y-4">
              <Package className="w-10 h-10 text-bone/25 mx-auto stroke-[1.2]" />
              <h3 className="font-display text-xl text-bone">No compound history.</h3>
              <p className="text-bone/55 text-xs max-w-sm mx-auto leading-relaxed">
                When you pass through checkout and secure compounding formulations, your active
                orders with tracking details appear here.
              </p>
              <div className="pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center px-6 py-3 text-[10px] tracking-widest uppercase bg-bone border border-bone text-charcoal hover:bg-transparent hover:text-bone transition-all duration-300 font-medium"
                >
                  Explore the Catalog
                </Link>
              </div>
            </div>
          )}

          {/* GUEST LOOKUP CARD SECTION (Fulfills order lookup for guest users) */}
          {!user && (
            <div className="border border-hairline p-8 bg-charcoal/40 space-y-6">
              <div className="space-y-1">
                <p className="eyebrow text-emerald font-semibold">Guest Reservation Portal</p>
                <h3 className="font-display text-lg text-bone">Trace guest selections</h3>
                <p className="text-bone/55 text-xs max-w-md">
                  If you checked out as a guest, search your compound order details using your Order
                  ID reference (and optional email verification) below.
                </p>
              </div>

              <form onSubmit={handleGuestLookup} className="space-y-4 max-w-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="eyebrow text-bone/45 block mb-1.5">Order ID *</span>
                    <input
                      type="text"
                      required
                      placeholder="Crypto UUID or ID code"
                      value={guestOrderId}
                      onChange={(e) => setGuestOrderId(e.target.value)}
                      className="w-full bg-ink/60 border border-hairline focus:border-emerald outline-none px-3.5 py-2.5 text-bone text-xs font-mono"
                    />
                  </label>

                  <label className="block">
                    <span className="eyebrow text-bone/45 block mb-1.5">Email Address</span>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full bg-ink/60 border border-hairline focus:border-emerald outline-none px-3.5 py-2.5 text-bone text-xs font-mono"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-3 bg-bone border border-bone text-charcoal hover:bg-transparent hover:text-bone text-[10px] tracking-widest font-semibold uppercase transition-all duration-300 flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>Lookup Reservation</span>
                </button>
              </form>

              {guestSearched && !guestOrderFound && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 flex items-center gap-2 max-w-md">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    No matching compound record. Check Order ID formatting or email spelling.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- SUBCOMPONENT: Visual Timeline Status Indicator Bullet ---
interface TimelinePointProps {
  label: string;
  active: boolean;
  current: boolean;
}

function TimelinePoint({ label, active, current }: TimelinePointProps) {
  return (
    <div className="flex items-center gap-3 md:flex-col md:items-center md:gap-2">
      <div
        className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 transition-all ${
          current
            ? "bg-emerald border-emerald animate-pulse scale-125 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
            : active
              ? "bg-emerald border-emerald"
              : "bg-charcoal border-hairline"
        }`}
      />
      <span
        className={`text-[10px] uppercase tracking-wider font-semibold font-mono ${current ? "text-emerald font-bold" : active ? "text-bone" : "text-bone/35"}`}
      >
        {label}
      </span>
    </div>
  );
}
