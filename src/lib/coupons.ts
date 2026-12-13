import { Coupon } from "@/types";

export interface CouponValidationResult {
  valid: boolean;
  coupon?: Coupon;
  error?: string;
}

export interface CouponBenefitBreakdown {
  orderDiscount: number;
  shippingDiscount: number;
  finalShipping: number;
  totalSavings: number;
  appliesToCurrentShipping: boolean;
}

/** Validate coupon activation, expiry, usage limits, and amount/quantity conditions. */
export function validateCouponEligibility(
  coupons: Coupon[],
  code: string,
  orderAmount: number,
  totalQuantity: number = 1,
): CouponValidationResult {
  const cleanCode = code.trim().toUpperCase();
  const coupon = coupons.find((c) => (c.code || "").toUpperCase() === cleanCode && c.isActive);
  if (!coupon) {
    return { valid: false, error: "Discount code is invalid or has expired." };
  }

  if (coupon.expiresAt) {
    const expiryMs = new Date(coupon.expiresAt).getTime();
    if (!Number.isNaN(expiryMs) && Date.now() > expiryMs) {
      return { valid: false, error: "This coupon code has expired." };
    }
  }

  if (coupon.maxUses && coupon.usageCount >= coupon.maxUses) {
    return { valid: false, error: "This coupon code has reached its maximum use limit." };
  }

  const minAmount = Number(coupon.minOrderAmount || 0);
  const minQty = Number(coupon.minQuantity || 0);
  const logic = coupon.conditionLogic === "any" ? "any" : "all";

  if (minAmount > 0 && minQty > 0) {
    const meetsAmount = orderAmount >= minAmount;
    const meetsQty = totalQuantity >= minQty;
    if (logic === "any" && !meetsAmount && !meetsQty) {
      return {
        valid: false,
        error: `Requires at least ₹${minAmount.toLocaleString("en-IN")} order amount or ${minQty} item(s).`,
      };
    }
    if (logic === "all") {
      if (!meetsAmount) {
        return {
          valid: false,
          error: `Minimum order of ₹${minAmount.toLocaleString("en-IN")} is required for this coupon.`,
        };
      }
      if (!meetsQty) {
        return {
          valid: false,
          error: `Minimum ${minQty} item(s) in bag required for this coupon.`,
        };
      }
    }
  } else if (minAmount > 0 && orderAmount < minAmount) {
    return {
      valid: false,
      error: `Minimum order of ₹${minAmount.toLocaleString("en-IN")} is required for this coupon.`,
    };
  } else if (minQty > 0 && totalQuantity < minQty) {
    return {
      valid: false,
      error: `Minimum ${minQty} item(s) in bag required for this coupon.`,
    };
  }

  return { valid: true, coupon };
}

/** Compute order subtotal discount and delivery/shipping fee discount for an active coupon. */
export function calculateCouponBenefits({
  coupon,
  subtotal,
  baseShipping,
  shippingMethod = "standard",
}: {
  coupon: Coupon | null | undefined;
  subtotal: number;
  baseShipping: number;
  shippingMethod?: "standard" | "express";
}): CouponBenefitBreakdown {
  if (!coupon || subtotal <= 0) {
    return {
      orderDiscount: 0,
      shippingDiscount: 0,
      finalShipping: baseShipping,
      totalSavings: 0,
      appliesToCurrentShipping: false,
    };
  }

  const target = coupon.target === "shipping" ? "shipping" : "order";
  if (target === "shipping") {
    const allowedOnMethod = shippingMethod === "standard" || Boolean(coupon.applyToExpress);
    if (!allowedOnMethod || baseShipping <= 0) {
      return {
        orderDiscount: 0,
        shippingDiscount: 0,
        finalShipping: baseShipping,
        totalSavings: 0,
        appliesToCurrentShipping: false,
      };
    }

    const shippingDiscount =
      coupon.type === "percentage"
        ? Math.min(baseShipping, Math.round(baseShipping * (coupon.value / 100)))
        : Math.min(baseShipping, Math.max(0, coupon.value));

    const finalShipping = Math.max(0, baseShipping - shippingDiscount);
    return {
      orderDiscount: 0,
      shippingDiscount,
      finalShipping,
      totalSavings: shippingDiscount,
      appliesToCurrentShipping: true,
    };
  }

  const orderDiscount =
    coupon.type === "percentage"
      ? Math.round(subtotal * (coupon.value / 100))
      : Math.min(Math.max(0, coupon.value), subtotal);

  return {
    orderDiscount,
    shippingDiscount: 0,
    finalShipping: baseShipping,
    totalSavings: orderDiscount,
    appliesToCurrentShipping: false,
  };
}

/** Human-readable label summarizing what a coupon gives the shopper. */
export function formatCouponOfferLabel(coupon: Coupon): string {
  const isShipping = coupon.target === "shipping";
  if (isShipping) {
    if (coupon.type === "percentage" && coupon.value >= 100) {
      return "Free Delivery (₹0 Shipping)";
    }
    return coupon.type === "percentage"
      ? `${coupon.value}% off delivery fee`
      : `₹${coupon.value} off delivery fee`;
  }
  return coupon.type === "percentage"
    ? `${coupon.value}% off your order`
    : `₹${coupon.value} off your order`;
}
