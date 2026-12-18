import { useState, useEffect, useMemo } from "react";
import { Order } from "@/types";
import { orderRepository } from "@/repositories/orderRepository";
import { adminService } from "@/services/adminService";
import { dispatchCustomerBillEmail } from "@/lib/orderEmail";
import { showToast } from "@/lib/toast";
import {
  Package,
  Search,
  Filter,
  Eye,
  Truck,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  Banknote,
  CheckCircle,
  Clock,
  Loader2,
  MessageCircle,
  Mail,
  Trash2,
} from "lucide-react";
import { buildCustomerWhatsappUrl } from "@/lib/whatsapp";

const STATUS_BADGE_MAP: Record<Order["status"], string> = {
  pending: "bg-amber-500/10 border-amber-500/30 text-amber-400",
  processing: "bg-blue-500/10 border-blue-500/30 text-blue-400",
  shipped: "bg-indigo-500/10 border-indigo-500/30 text-indigo-400",
  delivered: "bg-emerald/10 border-emerald/30 text-emerald",
  cancelled: "bg-red-500/10 border-red-500/30 text-red-400",
  return_requested: "bg-amber-500/10 border-amber-500/30 text-amber-400",
  returned: "bg-purple-500/10 border-purple-500/30 text-purple-400",
  refunded: "bg-emerald/10 border-emerald/30 text-emerald",
};

/** Admin panel for viewing, filtering, tracking, and updating customer orders & mailing paid bills. */
export function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<Order["status"]>("pending");
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<NonNullable<Order["paymentStatus"]>>("pending");
  const [editCarrier, setEditCarrier] = useState("");
  const [editTrackingNum, setEditTrackingNum] = useState("");
  const [editTrackingUrl, setEditTrackingUrl] = useState("");
  const [editRefundStatus, setEditRefundStatus] = useState<Order["refundStatus"]>("none");
  const [mailBillWhenPaid, setMailBillWhenPaid] = useState(true);
  const [sendingBill, setSendingBill] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const list = await orderRepository.getAllOrders();
      setOrders(list);
    } catch (err) {
      console.error("[OrdersManager] Failed to load orders:", err);
      showToast.error("Load Error", "Unable to fetch orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
    showToast.success("Orders Refreshed", "Synced latest customer orders.");
  };

  const handleDeleteAllOrders = async () => {
    if (orders.length === 0 || deletingAll) return;
    const confirmed = window.confirm(
      `Permanently delete all ${orders.length} order${orders.length === 1 ? "" : "s"} (and their items/payment records) to start fresh? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingAll(true);
    try {
      await orderRepository.deleteAllOrders();
      setOrders([]);
      setSelectedOrder(null);
      showToast.success("All Orders Deleted", "Order history wiped cleanly to start fresh.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not delete orders.";
      showToast.error("Delete Failed", msg);
    } finally {
      setDeletingAll(false);
    }
  };

  const summary = useMemo(() => {
    const active = orders.filter((o) =>
      ["pending", "processing", "shipped"].includes(o.status),
    ).length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const returns = orders.filter((o) =>
      ["return_requested", "returned"].includes(o.status),
    ).length;
    const revenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return { total: orders.length, active, delivered, returns, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.fullName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        (o.phone || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.paymentStatus || "pending");
    setEditCarrier(order.carrier || "Delhivery Safe Skincare Division");
    setEditTrackingNum(order.trackingNumber || "");
    setEditTrackingUrl(order.trackingUrl || "");
    setEditRefundStatus(order.refundStatus || "none");
    setMailBillWhenPaid(true);
  };

  const sendPaidBillToCustomer = async (order: Order) => {
    await adminService.loadPrivateSettingsAsync();
    const res = await dispatchCustomerBillEmail({
      order,
      settings: adminService.getContactSettings(),
    });
    return res;
  };

  const handleMarkPaymentDoneAndMailBill = async () => {
    if (!selectedOrder) return;
    setSendingBill(true);
    try {
      const nextStatus: Order["status"] =
        selectedOrder.status === "pending" ? "processing" : editStatus;
      const updated = await orderRepository.updateOrder(selectedOrder.id, {
        status: nextStatus,
        paymentStatus: "collected",
        carrier: editCarrier.trim(),
        trackingNumber: editTrackingNum.trim(),
        trackingUrl: editTrackingUrl.trim(),
        refundStatus: editRefundStatus,
      });

      if (!updated) {
        showToast.error("Update Failed", "Could not mark payment as done.");
        return;
      }

      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setSelectedOrder(updated);
      setEditPaymentStatus("collected");
      setEditStatus(updated.status);

      const billRes = await sendPaidBillToCustomer(updated);
      if (billRes.sent) {
        showToast.success(
          "Payment Done & Bill Emailed",
          `Marked paid and emailed bill to ${updated.email} via ${billRes.provider || "email"}.`,
        );
      } else {
        showToast.warning(
          "Payment Marked Done (Email Skipped)",
          billRes.error || "Configure an email provider in Admin -> Contact & Settings to mail bills.",
        );
      }
      setSelectedOrder(null);
    } finally {
      setSendingBill(false);
    }
  };

  const handleSaveOrderUpdates = async () => {
    if (!selectedOrder) return;

    const wasPaid =
      selectedOrder.paymentStatus === "collected" || selectedOrder.paymentStatus === "completed";
    const isNowPaid = editPaymentStatus === "collected" || editPaymentStatus === "completed";

    const updated = await orderRepository.updateOrder(selectedOrder.id, {
      status: editStatus,
      paymentStatus: editPaymentStatus,
      carrier: editCarrier.trim(),
      trackingNumber: editTrackingNum.trim(),
      trackingUrl: editTrackingUrl.trim(),
      refundStatus: editRefundStatus,
    });

    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setSelectedOrder(updated);

      if (!wasPaid && isNowPaid && mailBillWhenPaid) {
        const billRes = await sendPaidBillToCustomer(updated);
        if (billRes.sent) {
          showToast.success(
            "Order Updated & Bill Emailed",
            `Payment marked done and bill mailed to ${updated.email}.`,
          );
        } else {
          showToast.warning(
            "Order Updated (Bill Email Pending)",
            billRes.error || "Order saved, but email provider is not configured.",
          );
        }
      } else {
        showToast.success(
          "Order Updated",
          `Order #${updated.id.slice(0, 8).toUpperCase()} set to ${updated.status.toUpperCase()}.`,
        );
      }
      setSelectedOrder(null);
    } else {
      showToast.error("Update Failed", "Could not update order record.");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-emerald w-8 h-8 mb-4" />
        <p className="eyebrow animate-pulse">Loading customer orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header + Refresh */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-hairline pb-4">
        <div>
          <p className="eyebrow text-bone/45 mb-1">Fulfillment Queue</p>
          <h2 className="font-display text-2xl text-bone">Customer Orders</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDeleteAllOrders}
            disabled={orders.length === 0 || deletingAll}
            className="flex items-center gap-2 px-4 py-2 border border-red-500/35 hover:border-red-400 hover:bg-red-500/10 text-[10px] tracking-widest uppercase text-red-400 transition-colors disabled:opacity-35 disabled:pointer-events-none"
          >
            {deletingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            Delete All Orders
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 border border-hairline hover:border-bone/40 text-[10px] tracking-widest uppercase text-bone/80 hover:text-bone transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Sync Orders
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-hairline bg-charcoal/40 p-4">
          <p className="eyebrow text-bone/45 mb-2 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-emerald" /> Total Orders
          </p>
          <p className="font-display text-2xl text-bone">{summary.total}</p>
        </div>
        <div className="border border-hairline bg-charcoal/40 p-4">
          <p className="eyebrow text-bone/45 mb-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Active Pipeline
          </p>
          <p className="font-display text-2xl text-bone">{summary.active}</p>
        </div>
        <div className="border border-hairline bg-charcoal/40 p-4">
          <p className="eyebrow text-bone/45 mb-2 flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald" /> Delivered
          </p>
          <p className="font-display text-2xl text-bone">{summary.delivered}</p>
        </div>
        <div className="border border-hairline bg-charcoal/40 p-4">
          <p className="eyebrow text-bone/45 mb-2 flex items-center gap-1.5">
            <Banknote className="w-3.5 h-3.5 text-emerald" /> Gross Value
          </p>
          <p className="font-display text-2xl text-emerald">
            ₹{summary.revenue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-bone/45 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by Order ID, customer name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-charcoal/40 border border-hairline focus:border-emerald outline-none py-2.5 pl-10 pr-4 text-xs text-bone"
          />
        </div>
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-1 px-3 border border-hairline bg-bone/5 text-bone/45 text-[10px] uppercase font-bold">
            <Filter className="w-3.5 h-3.5" /> Status
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-charcoal border border-hairline text-xs text-bone px-3 py-2 outline-none focus:border-emerald"
          >
            <option value="all">ALL ORDERS ({orders.length})</option>
            <option value="pending">PENDING</option>
            <option value="processing">PROCESSING</option>
            <option value="shipped">SHIPPED</option>
            <option value="delivered">DELIVERED</option>
            <option value="cancelled">CANCELLED</option>
            <option value="return_requested">RETURN REQUESTED</option>
            <option value="returned">RETURNED</option>
            <option value="refunded">REFUNDED</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="border border-hairline bg-charcoal/20">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-hairline text-bone/45 text-[10px] tracking-wider uppercase bg-charcoal/45">
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Placed</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Total</th>
                <th className="p-4 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-bone/45">
                    {orders.length === 0
                      ? "No orders have been placed yet. Completed checkout orders will appear here."
                      : "No orders match the current search or status filter."}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-bone/[0.02]">
                    <td className="p-4 font-mono font-bold text-bone">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-bone">{order.fullName}</p>
                      <p className="text-[10px] text-bone/45 font-mono">{order.email}</p>
                      {order.phone && (
                        <p className="text-[10px] text-bone/40 font-mono">{order.phone}</p>
                      )}
                    </td>
                    <td className="p-4 text-bone/75">
                      {order.items && order.items.length > 0 ? (
                        <div className="space-y-0.5">
                          {order.items.map((item, idx) => (
                            <p key={`${item.productSlug}-${idx}`} className="font-mono text-[11px]">
                              {item.productSlug} × {item.qty}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <span className="text-bone/40">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="inline-block text-[9px] tracking-wider uppercase font-mono px-2 py-0.5 border border-hairline bg-bone/5 text-bone">
                        {order.paymentMethod === "cod"
                          ? "WHATSAPP"
                          : (order.paymentMethod || "whatsapp").toUpperCase()}
                      </span>
                      <p
                        className={`text-[9px] uppercase mt-1 ${
                          order.paymentStatus === "collected" ||
                          order.paymentStatus === "completed"
                            ? "text-emerald font-semibold"
                            : "text-amber-400"
                        }`}
                      >
                        {order.paymentStatus === "collected" || order.paymentStatus === "completed"
                          ? "PAYMENT DONE"
                          : order.paymentStatus || "pending"}
                      </p>
                    </td>
                    <td className="p-4 font-mono text-bone/65 text-[11px]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[8px] tracking-[0.15em] font-bold px-2 py-0.5 border uppercase ${
                          STATUS_BADGE_MAP[order.status] || "bg-bone/5 border-bone/20 text-bone/70"
                        }`}
                      >
                        {order.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-medium text-emerald">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        type="button"
                        onClick={() => openOrderModal(order)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-hairline hover:border-emerald text-[9px] tracking-widest uppercase text-bone/85 hover:text-emerald transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" /> Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Edit Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="border border-hairline bg-charcoal w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-start border-b border-hairline pb-4">
              <div>
                <p className="eyebrow text-bone/45 mb-1">Order Management</p>
                <h3 className="font-display text-xl text-bone uppercase font-mono">
                  #{selectedOrder.id.slice(0, 8).toUpperCase()} ·{" "}
                  {(selectedOrder.paymentMethod || "cod").toUpperCase()}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-bone/45 hover:text-bone font-mono text-xs uppercase tracking-widest border border-hairline px-3 py-1.5 hover:bg-bone/5"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-bone">
              {/* Left Column: Customer & Items */}
              <div className="space-y-4">
                <h5 className="font-display text-sm text-bone border-b border-hairline pb-2">
                  Customer & Destination
                </h5>
                <div>
                  <p className="text-bone/45 eyebrow mb-0.5">Recipient</p>
                  <p className="font-medium">{selectedOrder.fullName}</p>
                </div>
                <div>
                  <p className="text-bone/45 eyebrow mb-0.5">Email / Phone</p>
                  <p className="font-mono">
                    {selectedOrder.email} · {selectedOrder.phone}
                  </p>
                </div>
                <div>
                  <p className="text-bone/45 eyebrow mb-0.5">Shipping Address</p>
                  <p className="leading-relaxed text-bone/80">
                    {selectedOrder.address}, {selectedOrder.city}
                    {selectedOrder.state ? `, ${selectedOrder.state}` : ""} -{" "}
                    {selectedOrder.postalCode}
                  </p>
                </div>

                <h5 className="font-display text-sm text-bone border-b border-hairline pt-2 pb-2">
                  Items Ordered
                </h5>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={`${item.productSlug}-${idx}`}
                      className="flex justify-between items-center bg-bone/5 p-2 border border-hairline/50 font-mono"
                    >
                      <span>
                        {item.productSlug} (×{item.qty})
                      </span>
                      <span className="text-emerald">
                        ₹{(item.price * item.qty).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                  {selectedOrder.discountAmount ? (
                    <div className="flex justify-between text-emerald text-[11px] font-mono">
                      <span>Discount ({selectedOrder.couponCode || "COUPON"})</span>
                      <span>-₹{selectedOrder.discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between font-bold text-bone border-t border-hairline pt-2">
                    <span>TOTAL ({(selectedOrder.paymentMethod || "cod").toUpperCase()}):</span>
                    <span className="text-emerald font-mono">
                      ₹{selectedOrder.totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Fulfillment & Payment Controls */}
              <div className="space-y-4 bg-charcoal/40 p-4 border border-hairline">
                <h5 className="font-display text-sm border-b border-hairline pb-2 flex items-center gap-1.5 text-emerald">
                  <Truck className="w-4 h-4" /> Fulfillment Controls
                </h5>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Order Status</span>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Order["status"])}
                    className="w-full bg-charcoal border border-hairline text-bone text-xs px-3 py-2 outline-none focus:border-emerald"
                  >
                    <option value="pending">PENDING</option>
                    <option value="processing">PROCESSING</option>
                    <option value="shipped">SHIPPED</option>
                    <option value="delivered">DELIVERED</option>
                    <option value="cancelled">CANCELLED</option>
                    <option value="return_requested">RETURN REQUESTED</option>
                    <option value="returned">RETURNED</option>
                    <option value="refunded">REFUNDED</option>
                  </select>
                </label>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">
                    Payment Status ({selectedOrder.paymentMethod === "cod" ? "WHATSAPP" : (selectedOrder.paymentMethod || "whatsapp").toUpperCase()})
                  </span>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) =>
                      setEditPaymentStatus(e.target.value as NonNullable<Order["paymentStatus"]>)
                    }
                    className="w-full bg-charcoal border border-hairline text-bone text-xs px-3 py-2 outline-none focus:border-emerald"
                  >
                    <option value="pending">PENDING (WHATSAPP PAYMENT DUE)</option>
                    <option value="collected">PAYMENT DONE (PAID)</option>
                    <option value="completed">COMPLETED (PAID)</option>
                    <option value="failed">FAILED</option>
                    <option value="refunded">REFUNDED</option>
                  </select>
                </label>

                <label className="flex items-center gap-2 text-[11px] text-bone/75 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={mailBillWhenPaid}
                    onChange={(e) => setMailBillWhenPaid(e.target.checked)}
                    className="h-3.5 w-3.5 accent-emerald"
                  />
                  <span>Mail bill to buyer automatically when payment is marked Done</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="block">
                    <span className="eyebrow text-bone/55 block mb-1">Carrier</span>
                    <input
                      type="text"
                      value={editCarrier}
                      onChange={(e) => setEditCarrier(e.target.value)}
                      className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="eyebrow text-bone/55 block mb-1">Tracking ID #</span>
                    <input
                      type="text"
                      value={editTrackingNum}
                      onChange={(e) => setEditTrackingNum(e.target.value)}
                      placeholder="Auto-generated when Paid"
                      className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono placeholder:text-bone/25"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">
                    Tracking Link (Shown as Track Order Button to Customer)
                  </span>
                  <input
                    type="url"
                    value={editTrackingUrl}
                    onChange={(e) => setEditTrackingUrl(e.target.value)}
                    placeholder="https://www.delhivery.com/track/package/..."
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono placeholder:text-bone/25"
                  />
                </label>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1 flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5 text-bone/60" /> Refund Status
                  </span>
                  <select
                    value={editRefundStatus}
                    onChange={(e) => setEditRefundStatus(e.target.value as Order["refundStatus"])}
                    className="w-full bg-charcoal border border-hairline text-bone text-xs px-3 py-2 outline-none focus:border-emerald"
                  >
                    <option value="none">NONE</option>
                    <option value="requested">REQUESTED</option>
                    <option value="approved">APPROVED</option>
                    <option value="processed">PROCESSED</option>
                    <option value="rejected">REJECTED</option>
                  </select>
                </label>

                {selectedOrder.returnReason && (
                  <div className="bg-amber-500/[0.04] border border-amber-500/20 p-3 text-[11px] leading-relaxed">
                    <p className="font-bold text-amber-500 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Return Reason:{" "}
                      {selectedOrder.returnReason}
                    </p>
                    <p className="text-bone/70 mt-1">
                      Details: {selectedOrder.returnDetails || "No additional notes."}
                    </p>
                  </div>
                )}

                {selectedOrder.paymentStatus !== "collected" &&
                selectedOrder.paymentStatus !== "completed" ? (
                  <button
                    type="button"
                    disabled={sendingBill}
                    onClick={handleMarkPaymentDoneAndMailBill}
                    className="w-full py-3 bg-emerald hover:bg-forest disabled:opacity-50 text-[10px] tracking-widest uppercase text-bone font-bold transition-colors mt-2 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {sendingBill ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mail className="w-3.5 h-3.5" />
                    )}
                    Mark Payment Done &amp; Mail Bill
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={sendingBill}
                    onClick={async () => {
                      setSendingBill(true);
                      try {
                        const res = await sendPaidBillToCustomer(selectedOrder);
                        if (res.sent) {
                          showToast.success("Bill Emailed", `Sent paid bill to ${selectedOrder.email}.`);
                        } else {
                          showToast.error("Email Failed", res.error || "Unable to send bill email.");
                        }
                      } finally {
                        setSendingBill(false);
                      }
                    }}
                    className="w-full py-2.5 border border-emerald/40 hover:bg-emerald/15 disabled:opacity-50 text-[10px] tracking-widest uppercase text-emerald font-semibold transition-colors mt-2 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Resend Paid Bill Email to Buyer
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveOrderUpdates}
                  className="w-full py-2.5 border border-hairline hover:border-bone text-[10px] tracking-widest uppercase text-bone font-semibold transition-colors cursor-pointer"
                >
                  Save Order Changes
                </button>

                {buildCustomerWhatsappUrl(selectedOrder.phone, selectedOrder) && (
                  <a
                    href={buildCustomerWhatsappUrl(selectedOrder.phone, selectedOrder)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 border border-emerald/40 bg-emerald/10 hover:bg-emerald/20 text-[10px] tracking-widest uppercase text-emerald font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Message Buyer on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
