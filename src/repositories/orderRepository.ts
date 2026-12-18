import { supabase, isConfigured } from "@/lib/supabase";
import { COMPANY_DETAILS, STORAGE_KEYS } from "@/lib/constants";
import { ContactSettings, Order, OrderItem } from "@/types";
import { DatabaseError } from "@/lib/exceptions";
import {
  dispatchOrderEmailNotification,
  inferOrderChangeEventType,
} from "@/lib/orderEmail";
import { normalizeTrackingUrl } from "@/lib/tracking";

function getConfiguredCarrier(): string {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw) as { defaultCarrier?: string };
        if (parsed?.defaultCarrier?.trim()) return parsed.defaultCarrier.trim();
      }
    } catch {
      // ignore storage error
    }
  }
  return COMPANY_DETAILS.defaultCarrier;
}

interface DbOrderItem {
  id: string;
  order_id: string;
  product_slug: string;
  qty: number;
  price: number;
}

interface DbOrder {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  address: string;
  city: string;
  state?: string;
  postal_code: string;
  phone: string;
  total_amount: number;
  subtotal?: number;
  discount_amount?: number;
  shipping_cost?: number;
  tax_amount?: number;
  coupon_code?: string;
  payment_method?: "cod" | "upi" | "card";
  payment_status?: "pending" | "collected" | "completed" | "failed" | "refunded";
  tracking_number?: string;
  tracking_url?: string;
  carrier?: string;
  tracking_timeline?: { status: string; date: string; description: string }[];
  return_reason?: string;
  return_details?: string;
  refund_status?: "none" | "requested" | "approved" | "processed" | "rejected";
  refund_amount?: number;
  status:
    | "pending"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "return_requested"
    | "returned"
    | "refunded";
  created_at: string;
  order_items?: DbOrderItem[];
}

function mapDbOrderToOrder(o: DbOrder, matchingLocal?: Order): Order {
  return {
    id: o.id,
    userId: o.user_id,
    email: o.email,
    fullName: o.full_name,
    address: o.address,
    city: o.city,
    state: o.state || matchingLocal?.state,
    postalCode: o.postal_code,
    phone: o.phone,
    totalAmount: Number(o.total_amount),
    subtotal: o.subtotal !== undefined && o.subtotal !== null ? Number(o.subtotal) : matchingLocal?.subtotal,
    discountAmount: o.discount_amount ?? matchingLocal?.discountAmount ?? 0,
    shippingCost: o.shipping_cost ?? matchingLocal?.shippingCost ?? 0,
    taxAmount: o.tax_amount !== undefined && o.tax_amount !== null ? Number(o.tax_amount) : matchingLocal?.taxAmount,
    couponCode: o.coupon_code || matchingLocal?.couponCode,
    paymentMethod: o.payment_method || matchingLocal?.paymentMethod || "cod",
    paymentStatus: o.payment_status || matchingLocal?.paymentStatus || "pending",
    status: o.status,
    createdAt: o.created_at,
    trackingNumber: (() => {
      const resolvedPayment = o.payment_status || matchingLocal?.paymentStatus || "pending";
      const isPaid = resolvedPayment === "collected" || resolvedPayment === "completed";
      if (!isPaid) return "";
      return (
        o.tracking_number ||
        matchingLocal?.trackingNumber ||
        `RT${String(o.id || "").replace(/[^0-9]/g, "").padEnd(9, "4").slice(0, 9)}IN`
      );
    })(),
    trackingUrl: (() => {
      const resolvedPayment = o.payment_status || matchingLocal?.paymentStatus || "pending";
      const isPaid = resolvedPayment === "collected" || resolvedPayment === "completed";
      if (!isPaid) return "";
      return normalizeTrackingUrl(o.tracking_url || matchingLocal?.trackingUrl || "");
    })(),
    carrier: o.carrier || matchingLocal?.carrier || getConfiguredCarrier(),
    trackingTimeline:
      Array.isArray(o.tracking_timeline) && o.tracking_timeline.length > 0
        ? o.tracking_timeline
        : matchingLocal?.trackingTimeline || [
            {
              status: "Ordered",
              date: new Date(o.created_at).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              description: "Formulation order placed and confirmed.",
            },
          ],
    returnReason: o.return_reason || matchingLocal?.returnReason,
    returnDetails: o.return_details || matchingLocal?.returnDetails,
    refundStatus: o.refund_status || matchingLocal?.refundStatus || "none",
    refundAmount:
      o.refund_amount !== undefined && o.refund_amount !== null
        ? Number(o.refund_amount)
        : matchingLocal?.refundAmount,
    items: (o.order_items || []).map((i: DbOrderItem) => ({
      id: i.id,
      orderId: i.order_id,
      productSlug: i.product_slug,
      qty: i.qty,
      price: Number(i.price),
    })),
  };
}

// Helpers for localStorage fallback persistence
const getLocalOrders = (): Order[] => {
  if (typeof window === "undefined") return [];
  try {
    const saved = localStorage.getItem("root-orders");
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    console.error("Failed to parse orders from localStorage", e);
    return [];
  }
};

const saveLocalOrders = (orders: Order[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("root-orders", JSON.stringify(orders));
  } catch (e) {
    console.error("Failed to save orders to localStorage", e);
  }
};

export const orderRepository = {
  async createOrder(
    order: Omit<Order, "id" | "createdAt" | "status">,
    items: OrderItem[],
  ): Promise<Order> {
    const orderId = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const status = "pending" as const;

    const paymentStatus = order.paymentStatus || "pending";
    const isPaymentDone = paymentStatus === "collected" || paymentStatus === "completed";
    // Tracking ID and tracking link only activate once payment is marked Done by Admin
    const trackingNumber = isPaymentDone
      ? order.trackingNumber || "RT" + Math.floor(100000000 + Math.random() * 900000000) + "IN"
      : "";
    const trackingUrl = isPaymentDone ? normalizeTrackingUrl(order.trackingUrl) : "";
    const carrier = order.carrier || getConfiguredCarrier();
    const trackingTimeline = [
      {
        status: "Ordered",
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        description: "Formulation order placed and awaiting payment confirmation.",
      },
    ];

    const newOrder: Order = {
      ...order,
      paymentMethod: order.paymentMethod || "cod",
      paymentStatus,
      id: orderId,
      createdAt,
      status,
      trackingNumber,
      trackingUrl,
      carrier,
      trackingTimeline,
      refundStatus: "none",
      items: items.map((item) => ({ ...item, orderId })),
    };

    // Save to local storage cache immediately so user & admin always see it
    const local = getLocalOrders();
    local.unshift(newOrder);
    saveLocalOrders(local);

    try {
      // 1. Insert order record into Supabase without .select() so guest RLS INSERT succeeds
      const baseInsertPayload = {
        id: orderId,
        user_id: order.userId || null,
        email: order.email,
        full_name: order.fullName,
        address: order.address,
        city: order.city,
        state: order.state || "Maharashtra",
        postal_code: order.postalCode,
        phone: order.phone,
        total_amount: order.totalAmount,
        discount_amount: order.discountAmount || 0,
        shipping_cost: order.shippingCost || 0,
        status,
        created_at: createdAt,
      };
      const extendedInsertPayload = {
        ...baseInsertPayload,
        subtotal: order.subtotal ?? null,
        tax_amount: order.taxAmount ?? null,
        coupon_code: order.couponCode ?? null,
        payment_method: newOrder.paymentMethod,
        payment_status: newOrder.paymentStatus,
        tracking_number: trackingNumber || null,
        tracking_url: trackingUrl || null,
        carrier,
        tracking_timeline: trackingTimeline,
        refund_status: "none",
      };

      let { error: orderError } = await supabase.from("orders").insert(extendedInsertPayload);
      if (orderError && /column|schema cache/i.test(orderError.message || "")) {
        const retry = await supabase.from("orders").insert(baseInsertPayload);
        orderError = retry.error;
      }

      if (orderError) {
        console.warn(
          "[Order Repository] Failed to store order in Supabase table:",
          orderError.message,
        );
      } else {
        // 2. Try to insert order items into Supabase
        const dbItemsToInsert = items.map((item) => ({
          id: crypto.randomUUID(),
          order_id: orderId,
          product_slug: item.productSlug,
          qty: item.qty,
          price: item.price,
        }));

        const { error: itemsError } = await supabase.from("order_items").insert(dbItemsToInsert);
        if (itemsError) {
          console.error("[Order Repository] Failed to store order items in Supabase:", itemsError);
        }

        // 3. Record payment method (COD now, UPI later) in Supabase payments table
        if (isConfigured) {
          await supabase.from("payments").insert({
            order_id: orderId,
            user_id: order.userId || null,
            payment_method: newOrder.paymentMethod || "cod",
            payment_status: "pending",
            amount: order.totalAmount,
          });
        }
      }
    } catch (error) {
      console.warn("[Order Repository] Database capture failed. Storing order locally:", error);
    }

    return newOrder;
  },

  async getAllOrders(): Promise<Order[]> {
    const local = getLocalOrders();

    if (!isConfigured) {
      return [...local].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }

    try {
      const { data: dbOrders, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_items (*)
        `,
        )
        .order("created_at", { ascending: false });

      if (error) {
        throw new DatabaseError("Failed to fetch all orders from database", error);
      }

      if (Array.isArray(dbOrders)) {
        const mappedDbOrders = (dbOrders as unknown as DbOrder[]).map((o) =>
          mapDbOrderToOrder(o, local.find((l) => l.id === o.id)),
        );
        saveLocalOrders(mappedDbOrders);
        return mappedDbOrders;
      }
    } catch (error) {
      console.warn("[Order Repository] Admin DB fetch failed, using local orders:", error);
    }

    return [...local].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  async getOrdersByUserId(userId: string | null): Promise<Order[]> {
    const local = getLocalOrders();

    if (!userId) {
      // Guest view: only return guest orders cached in this browser session
      return local.filter((o) => !o.userId);
    }

    const userLocal = local.filter((o) => o.userId === userId);

    if (!isConfigured) {
      return userLocal;
    }

    try {
      const { data: dbOrders, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_items (*)
        `,
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        throw new DatabaseError("Failed to fetch user orders from database", error);
      }

      if (Array.isArray(dbOrders)) {
        const mappedDbOrders: Order[] = (dbOrders as unknown as DbOrder[]).map((o: DbOrder) =>
          mapDbOrderToOrder(o, local.find((l) => l.id === o.id)),
        );
        saveLocalOrders([...mappedDbOrders, ...local.filter((o) => o.userId !== userId)]);
        return mappedDbOrders;
      }
    } catch (error) {
      console.warn("[Order Repository] Database offline or error. Returning local orders:", error);
    }

    return userLocal;
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    const local = getLocalOrders();
    const foundLocal = local.find(
      (o) => o.id === orderId || o.id.toLowerCase().startsWith(orderId.toLowerCase()),
    );

    try {
      const { data: dbOrder, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_items (*)
        `,
        )
        .eq("id", foundLocal?.id || orderId)
        .single();

      if (!error && dbOrder) {
        return mapDbOrderToOrder(dbOrder as unknown as DbOrder, foundLocal);
      }
    } catch (e) {
      console.warn("[Order Repository] DB error fetching order, using local storage:", e);
    }

    return foundLocal || null;
  },

  async updateOrder(orderId: string, updates: Partial<Order>): Promise<Order | null> {
    const local = getLocalOrders();
    const index = local.findIndex((o) => o.id === orderId);
    const existing = index !== -1 ? local[index] : await this.getOrderById(orderId);

    if (!existing) {
      return null;
    }

    let nextTimeline = updates.trackingTimeline || existing.trackingTimeline || [];
    if (updates.status && updates.status !== existing.status && !updates.trackingTimeline) {
      const statusLabels: Record<Order["status"], { status: string; description: string }> = {
        pending: { status: "Ordered", description: "Order received and queued for compounding." },
        processing: {
          status: "Compounding",
          description: "Botanical batch is being blended and packed.",
        },
        shipped: {
          status: "Dispatched",
          description: `Handed over to ${updates.carrier || existing.carrier || "courier partner"}.`,
        },
        delivered: {
          status: "Delivered",
          description: "Delivered to recipient address.",
        },
        cancelled: {
          status: "Cancelled",
          description: "Order has been cancelled.",
        },
        return_requested: {
          status: "Return Requested",
          description: "Return request logged by customer.",
        },
        returned: {
          status: "Returned",
          description: "Returned parcel received at studio.",
        },
        refunded: {
          status: "Refunded",
          description: "Refund settled.",
        },
      };
      const entry = statusLabels[updates.status];
      nextTimeline = [
        ...nextTimeline,
        {
          status: entry.status,
          date: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          description: entry.description,
        },
      ];
    }

    const nextPaymentStatus = updates.paymentStatus ?? existing.paymentStatus ?? "pending";
    const isNowPaid = nextPaymentStatus === "collected" || nextPaymentStatus === "completed";
    const requestedTracking =
      updates.trackingNumber !== undefined
        ? updates.trackingNumber.trim()
        : (existing.trackingNumber || "").trim();
    const resolvedTrackingNumber = isNowPaid
      ? requestedTracking || "RT" + Math.floor(100000000 + Math.random() * 900000000) + "IN"
      : "";
    const requestedTrackingUrl =
      updates.trackingUrl !== undefined
        ? normalizeTrackingUrl(updates.trackingUrl)
        : normalizeTrackingUrl(existing.trackingUrl);
    const resolvedTrackingUrl = isNowPaid ? requestedTrackingUrl : "";

    const effectiveUpdates: Partial<Order> = {
      ...updates,
      trackingNumber: resolvedTrackingNumber,
      trackingUrl: resolvedTrackingUrl,
    };

    const updatedOrder: Order = {
      ...existing,
      ...effectiveUpdates,
      trackingTimeline: nextTimeline,
    };

    if (index !== -1) {
      local[index] = updatedOrder;
    } else {
      local.unshift(updatedOrder);
    }
    saveLocalOrders(local);

    try {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (effectiveUpdates.trackingNumber !== undefined) {
        dbUpdates.tracking_number = effectiveUpdates.trackingNumber || null;
      }
      if (effectiveUpdates.trackingUrl !== undefined) {
        dbUpdates.tracking_url = effectiveUpdates.trackingUrl || null;
      }
      if (updates.carrier !== undefined) dbUpdates.carrier = updates.carrier;
      if (nextTimeline) dbUpdates.tracking_timeline = nextTimeline;
      if (updates.paymentStatus !== undefined) dbUpdates.payment_status = updates.paymentStatus;
      if (updates.returnReason !== undefined) dbUpdates.return_reason = updates.returnReason;
      if (updates.returnDetails !== undefined) dbUpdates.return_details = updates.returnDetails;
      if (updates.refundStatus !== undefined) dbUpdates.refund_status = updates.refundStatus;
      if (updates.refundAmount !== undefined) dbUpdates.refund_amount = updates.refundAmount;

      if (Object.keys(dbUpdates).length > 0) {
        const { error } = await supabase.from("orders").update(dbUpdates).eq("id", orderId);
        if (error && /column|schema cache/i.test(error.message || "")) {
          const { tracking_url: _omitted, ...withoutTrackingUrl } = dbUpdates;
          const retry = await supabase.from("orders").update(withoutTrackingUrl).eq("id", orderId);
          if (retry.error && updates.status) {
            await supabase.from("orders").update({ status: updates.status }).eq("id", orderId);
          }
        }
      }
      if (updates.paymentStatus && isConfigured) {
        const mappedDbPaymentStatus =
          updates.paymentStatus === "collected" ? "completed" : updates.paymentStatus;
        await supabase
          .from("payments")
          .update({ payment_status: mappedDbPaymentStatus })
          .eq("order_id", orderId);
      }
    } catch (e) {
      console.warn("[Order Repository] DB sync fail during order update:", e);
    }

    // Notify admin via full HTML order change email (status change, return request, cancellation, etc.)
    if (typeof window !== "undefined") {
      void (async () => {
        try {
          let customerPhoneOverride = updatedOrder.phone || "";
          if (!customerPhoneOverride) {
            try {
              const storedRaw = localStorage.getItem("root_user_profile");
              if (storedRaw) {
                const parsedProfile = JSON.parse(storedRaw) as { email?: string; phone?: string };
                if (
                  parsedProfile?.phone &&
                  (!updatedOrder.email ||
                    parsedProfile.email?.toLowerCase() === updatedOrder.email.toLowerCase())
                ) {
                  customerPhoneOverride = parsedProfile.phone;
                }
              }
            } catch {
              // ignore storage error
            }
          }
          if (!customerPhoneOverride && isConfigured && updatedOrder.userId) {
            const { data: profileRow } = await supabase
              .from("profiles")
              .select("phone")
              .eq("id", updatedOrder.userId)
              .maybeSingle();
            const fetchedPhone = (profileRow as { phone?: string } | null)?.phone;
            if (fetchedPhone) {
              customerPhoneOverride = String(fetchedPhone);
            }
          }

          let contactSettings: ContactSettings | null = null;
          try {
            const rawContact = localStorage.getItem("root-admin-contact-settings");
            if (rawContact) {
              contactSettings = JSON.parse(rawContact) as ContactSettings;
            }
          } catch {
            // ignore storage error
          }

          await dispatchOrderEmailNotification({
            eventType: inferOrderChangeEventType(updatedOrder, existing.status),
            order: updatedOrder,
            previousStatus: existing.status,
            customerPhoneOverride,
            settings: contactSettings,
          });
        } catch {
          // Non-blocking background notification
        }
      })();
    }

    return updatedOrder;
  },

  async deleteAllOrders(): Promise<void> {
    if (isConfigured) {
      const runDbDelete = () =>
        (
          supabase.from("orders").delete() as unknown as {
            not: (
              col: string,
              op: string,
              val: unknown,
            ) => Promise<{ error: { message?: string } | null }>;
          }
        ).not("id", "is", null);

      let { error } = await runDbDelete();
      if (
        error &&
        /jwt|token|expired|unauthorized|permission|row-level security/i.test(error.message || "")
      ) {
        const authApi = supabase.auth as { refreshSession?: () => Promise<unknown> };
        await authApi.refreshSession?.().catch(() => null);
        const retry = await runDbDelete();
        error = retry.error;
      }
      if (error) {
        throw new DatabaseError("Failed to delete all orders from Supabase", error);
      }
    }

    saveLocalOrders([]);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("root-orders");
      } catch {
        // ignore storage error
      }
      window.dispatchEvent(new CustomEvent("root-orders-change"));
    }
  },
};

export default orderRepository;
