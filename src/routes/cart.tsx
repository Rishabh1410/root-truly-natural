import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { shopService } from "@/services/shopService";
import { useCart, useWishlist } from "@/store/shop";
import { LinkButton } from "@/components/site/Button";
import { Reveal } from "@/components/site/Reveal";
import { useAuth } from "@/hooks/useAuth";
import { adminService } from "@/services/adminService";
import { Coupon, Product } from "@/types";
import { showToast } from "@/lib/toast";
import { calculateCouponBenefits, formatCouponOfferLabel } from "@/lib/coupons";
import { useShippingConfig } from "@/hooks/useCmsData";
import {
  ShoppingBag,
  Trash2,
  Heart,
  ArrowRight,
  Tag,
  ChevronDown,
  Loader2,
  Check,
  Percent,
  Info,
  Gift,
} from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart — Root" },
      { name: "description", content: "Your Root bag." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const items = useCart((s) => s.items);
  const couponCode = useCart((s) => s.couponCode);
  const setCouponCode = useCart((s) => s.setCouponCode);
  const shippingMethod = useCart((s) => s.shippingMethod);
  const setShippingMethod = useCart((s) => s.setShippingMethod);
  const shippingConfig = useShippingConfig();
  const effectiveShippingMethod = shippingConfig.expressEnabled ? shippingMethod : "standard";
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const wishlistToggle = useWishlist((s) => s.toggle);
  const wishlistHas = useWishlist((s) => s.has);
  const { user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  // Coupon & calculation states
  const [couponInput, setCouponInput] = useState("");
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    setAvailableCoupons(adminService.getCoupons().filter((c) => c.isActive));
    shopService.getProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  const rows = useMemo(() => {
    return items
      .map((i) => {
        const product = products.find((p) => p.slug === i.slug);
        return { ...i, product };
      })
      .filter((r): r is { slug: string; qty: number; product: Product } => !!r.product);
  }, [items, products]);

  // Math Calculations
  const subtotal = useMemo(() => {
    return rows.reduce((sum, r) => sum + r.product.price * r.qty, 0);
  }, [rows]);

  const totalItemsQty = useMemo(() => {
    return rows.reduce((sum, r) => sum + r.qty, 0);
  }, [rows]);

  const activeCoupon = useMemo(() => {
    if (!couponCode || subtotal === 0) return null;
    const res = adminService.validateCoupon(couponCode, subtotal, totalItemsQty);
    return res.valid && res.coupon ? res.coupon : null;
  }, [couponCode, subtotal, totalItemsQty]);

  const orderDiscountAmount = useMemo(() => {
    if (!activeCoupon || activeCoupon.target === "shipping" || subtotal === 0) return 0;
    if (activeCoupon.type === "percentage") {
      return Math.round(subtotal * (activeCoupon.value / 100));
    }
    if (activeCoupon.type === "flat") {
      return Math.min(activeCoupon.value, subtotal);
    }
    return 0;
  }, [activeCoupon, subtotal]);

  const discountedSubtotal = Math.max(0, subtotal - orderDiscountAmount);

  // Live Inventory-managed order-level delivery fee settings (single flat fee per order)
  const configuredDeliveryFee = Math.max(0, Number(shippingConfig.deliveryFee || 0));
  const freeShippingThreshold = Math.max(0, Number(shippingConfig.freeThreshold || 0));
  const isThresholdFreeMet =
    freeShippingThreshold > 0 && discountedSubtotal >= freeShippingThreshold;
  const amountToFreeShipping =
    freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - discountedSubtotal) : 0;

  const baseShippingCost = useMemo(() => {
    if (subtotal === 0) return 0;
    if (effectiveShippingMethod === "express") {
      return Math.max(0, Number(shippingConfig.expressFee || 0));
    }
    return isThresholdFreeMet ? 0 : configuredDeliveryFee;
  }, [
    subtotal,
    effectiveShippingMethod,
    shippingConfig.expressFee,
    isThresholdFreeMet,
    configuredDeliveryFee,
  ]);

  const couponBenefits = useMemo(
    () =>
      calculateCouponBenefits({
        coupon: activeCoupon,
        subtotal,
        baseShipping: baseShippingCost,
        shippingMethod: effectiveShippingMethod,
      }),
    [activeCoupon, subtotal, baseShippingCost, effectiveShippingMethod],
  );

  const shippingCost = couponBenefits.finalShipping;
  const isFreeShippingMet = configuredDeliveryFee === 0 || isThresholdFreeMet || shippingCost === 0;
  const finalTotal = discountedSubtotal + shippingCost;

  // Quantity boundaries validation helper
  const handleQuantityChange = (slug: string, qtyInput: number, maxStock: number) => {
    const validQty = Math.max(1, Math.min(qtyInput, maxStock));
    setQty(slug, validQty);
    if (qtyInput > maxStock) {
      showToast.warning("Stock limit reached", `Only ${maxStock} items available in our reserve.`);
    }
  };

  // Move to wishlist handler
  const handleMoveToWishlist = (slug: string, productName: string) => {
    if (!wishlistHas(slug)) {
      wishlistToggle(slug);
    }
    remove(slug);
    showToast.success(
      "Moved to wishlist",
      `${productName} is saved in your curated ritual collection.`,
    );
  };

  // Coupon handling (unified with Admin Coupon Manager)
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const codeClean = couponInput.trim().toUpperCase();
    if (!codeClean) return;

    setIsCalculating(true);
    setTimeout(() => {
      const validation = adminService.validateCoupon(codeClean, subtotal, totalItemsQty);
      if (validation.valid && validation.coupon) {
        setCouponCode(validation.coupon.code);
        const label = formatCouponOfferLabel(validation.coupon);
        showToast.success("Coupon applied", `${validation.coupon.code}: ${label}`);
      } else {
        showToast.error(
          "Invalid coupon code",
          validation.error || "The code you entered is invalid or expired.",
        );
      }
      setIsCalculating(false);
    }, 300);
  };

  const handleRemoveCoupon = () => {
    setCouponCode(null);
    setCouponInput("");
    showToast.info("Coupon removed", "Prices have reverted to original values.");
  };

  if (loading) {
    return (
      <div className="pt-40 pb-40 text-center flex flex-col items-center justify-center min-h-[60vh] bg-ink">
        <Loader2 className="animate-spin text-bone/45 w-10 h-10 mb-4" />
        <p className="eyebrow animate-pulse">Reviewing formulation reserves...</p>
      </div>
    );
  }

  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32 bg-ink min-h-screen">
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-10 sm:mb-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Shopping Bag</p>
        </Reveal>
        <Reveal delay={100}>
          <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-4">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.02]">
              A quiet edit.
            </h1>
            <p className="text-[10px] tracking-widest uppercase text-bone/40">
              {user ? (
                <span className="text-emerald/90 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse"></span>
                  Synced with Profile: {user.email}
                </span>
              ) : (
                <span className="text-bone/50">
                  Shopping as Guest —{" "}
                  <Link to="/account" className="link-underline font-medium text-bone">
                    Sign in
                  </Link>{" "}
                  to save across devices
                </span>
              )}
            </p>
          </div>
        </Reveal>
      </header>

      {rows.length === 0 ? (
        <div className="text-center px-6 py-20 max-w-lg mx-auto">
          <ShoppingBag className="w-12 h-12 text-bone/25 mx-auto mb-6 stroke-[1.2]" />
          <p className="text-bone/55 mb-8 italic">
            Your shopping bag is waiting for its selection of natural formulations.
          </p>
          <LinkButton to="/shop" variant="filled">
            Explore the Collection
          </LinkButton>
        </div>
      ) : (
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Cart Items Column */}
          <div className="lg:col-span-8 min-w-0 space-y-6">
            {/* Free Shipping Progress Indicator (only when Inventory threshold & fee are set) */}
            {freeShippingThreshold > 0 &&
              configuredDeliveryFee > 0 &&
              !isThresholdFreeMet &&
              effectiveShippingMethod === "standard" && (
              <div className="bg-charcoal/50 border border-hairline p-5 text-xs text-bone/80 flex flex-col gap-3 animate-fade-in">
                <div className="flex justify-between items-baseline">
                  <p className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-emerald" />
                    <span>
                      Add{" "}
                      <strong className="text-bone font-medium">
                        ₹{amountToFreeShipping.toLocaleString("en-IN")}
                      </strong>{" "}
                      more for{" "}
                      <strong className="text-bone font-medium">Free Standard Shipping</strong>
                    </span>
                  </p>
                  <span className="text-[10px] uppercase tracking-wider text-bone/45">
                    {Math.round((discountedSubtotal / freeShippingThreshold) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-ink h-1.5 overflow-hidden border border-hairline">
                  <div
                    className="bg-emerald h-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.min(100, (discountedSubtotal / freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {isFreeShippingMet && configuredDeliveryFee > 0 && effectiveShippingMethod === "standard" && (
              <div className="bg-charcoal/60 border border-emerald/25 p-4 text-xs text-emerald/90 flex items-center gap-2 animate-fade-in">
                <Check className="w-4 h-4 text-emerald" />
                <span>
                  Complimentary delivery applied to this order.
                </span>
              </div>
            )}

            <div className="divide-y divide-hairline border-y border-hairline">
              {rows.map((r) => {
                const stockLimit = r.product.stock !== undefined ? r.product.stock : 20;
                return (
                  <div key={r.slug} className="py-6 sm:py-8 flex flex-row gap-4 sm:gap-6 items-start">
                    {/* Image */}
                    <Link
                      to="/product/$slug"
                      params={{ slug: r.slug }}
                      className="w-20 h-24 sm:w-24 sm:h-28 bg-charcoal/60 border border-hairline overflow-hidden shrink-0 group"
                    >
                      <img
                        src={r.product.image}
                        alt={r.product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 space-y-2 w-full">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <Link to="/product/$slug" params={{ slug: r.slug }}>
                            <h2 className="font-display text-xl md:text-2xl text-bone link-underline inline-block">
                              {r.product.name}
                            </h2>
                          </Link>
                          <p className="text-bone/55 text-xs italic mt-1">{r.product.tagline}</p>
                        </div>
                        <p className="text-bone font-display text-lg shrink-0">
                          ₹{(r.product.price * r.qty).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-bone/50 tracking-wider">
                        <span>SIZE: {r.product.size}</span>
                        <span>SKU: {r.product.sku || "N/A"}</span>
                        <span>STOCK: {stockLimit} available</span>
                      </div>

                      {/* Interactive Actions */}
                      <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                        {/* Elegant quantity editor with validation */}
                        <div className="flex items-center gap-3">
                          <label className="text-[10px] uppercase tracking-widest text-bone/45">
                            QTY:
                          </label>
                          <div className="flex items-center bg-charcoal border border-hairline">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(r.slug, r.qty - 1, stockLimit)}
                              className="w-8 h-8 text-bone/60 hover:text-bone hover:bg-ink/30 transition-colors flex items-center justify-center font-display text-sm"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              value={r.qty}
                              onChange={(e) =>
                                handleQuantityChange(
                                  r.slug,
                                  parseInt(e.target.value) || 1,
                                  stockLimit,
                                )
                              }
                              className="w-10 h-8 text-center bg-transparent text-bone font-medium border-x border-hairline text-xs focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              min="1"
                              max={stockLimit}
                            />
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(r.slug, r.qty + 1, stockLimit)}
                              className="w-8 h-8 text-bone/60 hover:text-bone hover:bg-ink/30 transition-colors flex items-center justify-center font-display text-sm"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => handleMoveToWishlist(r.slug, r.product.name)}
                            className="text-bone/50 hover:text-emerald text-[10px] tracking-[0.18em] uppercase flex items-center gap-1.5 transition-colors group"
                          >
                            <Heart className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            Move to wishlist
                          </button>
                          <span className="text-bone/15 text-xs">|</span>
                          <button
                            type="button"
                            onClick={() => {
                              remove(r.slug);
                              showToast.success("Removed from bag", `${r.product.name} removed.`);
                            }}
                            className="text-bone/50 hover:text-red-400 text-[10px] tracking-[0.18em] uppercase flex items-center gap-1.5 transition-colors group"
                          >
                            <Trash2 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick shopping callback */}
            <div className="flex justify-between items-center pt-2">
              <Link
                to="/shop"
                className="text-bone/55 hover:text-bone text-[11px] tracking-[0.2em] uppercase flex items-center gap-2 transition-colors"
              >
                <span>← Continue browsing collection</span>
              </Link>
            </div>
          </div>

          {/* Cart Summary Column */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start min-w-0 space-y-6">
            {/* Calculation and checkout card */}
            <div className="bg-charcoal p-5 sm:p-8 border border-hairline relative overflow-hidden">
              {isCalculating && (
                <div className="absolute inset-0 bg-charcoal/70 backdrop-blur-[1px] flex items-center justify-center z-20 animate-fade-in">
                  <div className="text-center flex flex-col items-center">
                    <Loader2 className="animate-spin text-bone w-8 h-8 mb-2" />
                    <p className="text-[10px] tracking-widest uppercase text-bone/60">
                      Recalculating...
                    </p>
                  </div>
                </div>
              )}

              <p className="eyebrow mb-6">Bag Summary</p>

              <div className="space-y-3">
                <Row label="Original Subtotal" value={`₹${subtotal.toLocaleString("en-IN")}`} />

                {/* Coupon breakdown row */}
                {activeCoupon && couponBenefits.orderDiscount > 0 && (
                  <div className="flex justify-between items-center text-xs text-emerald py-1">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3 h-3" />
                      COUPON ({activeCoupon.code})
                    </span>
                    <span className="font-semibold">
                      - ₹{couponBenefits.orderDiscount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {activeCoupon && couponBenefits.shippingDiscount > 0 && (
                  <div className="flex justify-between items-center text-xs text-emerald py-1">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3 h-3" />
                      DELIVERY OFFER ({activeCoupon.code})
                    </span>
                    <span className="font-semibold">
                      - ₹{couponBenefits.shippingDiscount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                <div className="hairline my-2" />

                <Row
                  label={orderDiscountAmount > 0 ? "Discounted Subtotal" : "Subtotal"}
                  value={`₹${discountedSubtotal.toLocaleString("en-IN")}`}
                />

                {/* Express Shipping Option (only when enabled in Inventory) */}
                {shippingConfig.expressEnabled && (
                  <div className="pt-2 pb-1">
                    <div className="flex gap-2 justify-between items-center bg-ink/40 p-2 border border-hairline text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer text-bone/80">
                        <input
                          type="radio"
                          name="shipping"
                          checked={effectiveShippingMethod === "standard"}
                          onChange={() => setShippingMethod("standard")}
                          className="accent-bone"
                        />
                        Standard{" "}
                        {isThresholdFreeMet ||
                        configuredDeliveryFee === 0 ||
                        (activeCoupon?.target === "shipping" &&
                          activeCoupon.type === "percentage" &&
                          activeCoupon.value >= 100)
                          ? "(Free)"
                          : `(₹${configuredDeliveryFee})`}
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-bone/80">
                        <input
                          type="radio"
                          name="shipping"
                          checked={effectiveShippingMethod === "express"}
                          onChange={() => setShippingMethod("express")}
                          className="accent-bone"
                        />
                        Express (₹{Math.max(0, Number(shippingConfig.expressFee || 0))})
                      </label>
                    </div>
                  </div>
                )}

                <Row
                  label={
                    shippingConfig.expressEnabled
                      ? `Delivery (${effectiveShippingMethod === "express" ? "Express" : "Standard"} · Per Order)`
                      : "Delivery Fee (Per Order)"
                  }
                  value={shippingCost === 0 ? "Complimentary" : `₹${shippingCost}`}
                  className={shippingCost === 0 ? "text-emerald font-medium" : ""}
                />

                <div className="hairline my-4" />

                <Row label="Total" value={`₹${finalTotal.toLocaleString("en-IN")}`} bold />
              </div>

              {/* Coupon Form Input */}
              <div className="mt-8 border-t border-hairline pt-6">
                {!activeCoupon ? (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-bone/35 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="COUPON CODE"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="w-full bg-ink border border-hairline text-bone text-[11px] tracking-wider uppercase pl-9 pr-3 py-2.5 focus:outline-none focus:border-bone/50 placeholder:text-bone/25"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 border border-bone/60 hover:bg-bone hover:text-charcoal text-bone text-[10px] font-medium uppercase tracking-widest transition-all duration-300"
                    >
                      Apply
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between bg-emerald/10 border border-emerald/25 px-3 py-2.5 rounded text-xs text-emerald">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Check className="w-4 h-4 text-emerald" />
                      Active: {activeCoupon.code}
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-emerald hover:text-emerald/70 font-semibold uppercase tracking-wider text-[10px]"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Available Coupons Hint Box */}
                {!activeCoupon && availableCoupons.length > 0 && (
                  <div className="mt-4 bg-ink/30 border border-hairline p-3 text-[10px] space-y-1.5 text-bone/60">
                    <p className="font-semibold text-bone/80 flex items-center gap-1">
                      <Percent className="w-3 h-3 text-emerald" />
                      Available Ritual Discounts:
                    </p>
                    <ul className="space-y-1 divide-y divide-hairline/30">
                      {availableCoupons.slice(0, 5).map((c) => {
                        const conditions = [
                          c.minOrderAmount ? `Min ₹${c.minOrderAmount}` : "",
                          c.minQuantity ? `Min ${c.minQuantity} qty` : "",
                        ]
                          .filter(Boolean)
                          .join(c.conditionLogic === "any" ? " OR " : " + ");
                        return (
                          <li key={c.code} className="pt-1 flex justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setCouponInput(c.code)}
                              className="font-bold text-bone hover:text-emerald transition-colors shrink-0"
                            >
                              {c.code}
                            </button>
                            <span className="text-right">
                              {formatCouponOfferLabel(c)}
                              {conditions ? ` (${conditions})` : ""}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              <LinkButton to="/checkout" variant="filled" className="w-full mt-8 py-4 text-xs">
                Proceed to Checkout
              </LinkButton>
            </div>

            {/* Informational reassurance notice */}
            <div className="bg-charcoal/40 p-6 border border-hairline text-[11px] text-bone/55 leading-relaxed space-y-2">
              <p className="flex items-center gap-2 text-bone/70 uppercase tracking-widest text-[9px] font-medium">
                <Info className="w-3.5 h-3.5 text-bone/45" />
                Sincere Guarantee
              </p>
              <p>
                Root formulations are handcrafted in micro-batches using pure, bio-active
                botanicals. Because we do not use artificial preservatives, shelf life is curated
                for honest effectiveness.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

interface RowProps {
  label: string;
  value: string;
  subtitle?: string;
  bold?: boolean;
  className?: string;
}

function Row({ label, value, subtitle, bold, className = "" }: RowProps) {
  return (
    <div className={`flex justify-between py-1.5 items-baseline ${className}`}>
      <div className="flex flex-col">
        <span className={bold ? "text-bone font-display text-2xl" : "text-bone/75 text-xs"}>
          {label}
        </span>
        {subtitle && <span className="text-[9px] text-bone/35 tracking-wide">{subtitle}</span>}
      </div>
      <span className={bold ? "text-bone font-display text-2xl" : "text-bone font-medium text-xs"}>
        {value}
      </span>
    </div>
  );
}
