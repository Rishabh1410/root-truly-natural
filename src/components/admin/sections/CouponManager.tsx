import { useState, useEffect } from "react";
import { Coupon, SaleConfig } from "@/types";
import { adminService } from "@/services/adminService";
import { formatCouponOfferLabel } from "@/lib/coupons";
import { Tag, Plus, Trash2, Edit3, CheckCircle, XCircle, Megaphone, Truck } from "lucide-react";
import { showToast } from "@/lib/toast";
import { useAuth } from "@/hooks/useAuth";
import { SecurityLogger } from "@/lib/security";

export function CouponManager() {
  const { user } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  // Storewide Sale Banner state
  const [saleConfig, setSaleConfig] = useState<SaleConfig>(() => adminService.getSaleConfig());

  // Form View State
  const [isEditing, setIsEditing] = useState(false);
  const [formCode, setFormCode] = useState("");
  const [formTarget, setFormTarget] = useState<"order" | "shipping">("order");
  const [formType, setFormType] = useState<"percentage" | "flat">("percentage");
  const [formValue, setFormValue] = useState(15);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formMaxUses, setFormMaxUses] = useState<number | "">("");
  const [formMinOrder, setFormMinOrder] = useState<number | "">("");
  const [formMinQty, setFormMinQty] = useState<number | "">("");
  const [formConditionLogic, setFormConditionLogic] = useState<"all" | "any">("all");
  const [formApplyToExpress, setFormApplyToExpress] = useState(false);
  const [formExpires, setFormExpires] = useState("");

  const loadCoupons = async () => {
    setLoading(true);
    const list = await adminService.fetchCoupons();
    setCoupons(list);
    setSaleConfig(adminService.getSaleConfig());
    setLoading(false);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleSaveSaleBanner = (e: React.FormEvent) => {
    e.preventDefault();
    adminService.saveSaleConfig(saleConfig);
    showToast.success(
      "Sale Banner Updated",
      saleConfig.enabled
        ? "Storewide sale banner is now live across the storefront."
        : "Storewide sale banner has been hidden.",
    );
  };

  const handleOpenCreate = (preset: "order" | "free_shipping" = "order") => {
    if (preset === "free_shipping") {
      setFormCode("");
      setFormTarget("shipping");
      setFormType("percentage");
      setFormValue(100);
      setFormIsActive(true);
      setFormMaxUses("");
      setFormMinOrder("");
      setFormMinQty(2);
      setFormConditionLogic("any");
      setFormApplyToExpress(false);
      setFormExpires("");
    } else {
      setFormCode("");
      setFormTarget("order");
      setFormType("percentage");
      setFormValue(15);
      setFormIsActive(true);
      setFormMaxUses("");
      setFormMinOrder("");
      setFormMinQty("");
      setFormConditionLogic("all");
      setFormApplyToExpress(false);
      setFormExpires("");
    }
    setIsEditing(true);
  };

  const handleOpenEdit = (coupon: Coupon) => {
    setFormCode(coupon.code);
    setFormTarget(coupon.target === "shipping" ? "shipping" : "order");
    setFormType(coupon.type);
    setFormValue(coupon.value);
    setFormIsActive(coupon.isActive);
    setFormMaxUses(coupon.maxUses || "");
    setFormMinOrder(coupon.minOrderAmount || "");
    setFormMinQty(coupon.minQuantity || "");
    setFormConditionLogic(coupon.conditionLogic === "any" ? "any" : "all");
    setFormApplyToExpress(Boolean(coupon.applyToExpress));
    setFormExpires(coupon.expiresAt ? coupon.expiresAt.split("T")[0] : "");
    setIsEditing(true);
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode) {
      showToast.error("Form Validation", "Coupon code is required.");
      return;
    }

    const uppercaseCode = formCode.trim().toUpperCase();

    if (formType === "percentage" && (formValue <= 0 || formValue > 100)) {
      showToast.error("Form Validation", "Percentage discount must be between 1 and 100.");
      return;
    }
    if (formType === "flat" && formValue <= 0) {
      showToast.error("Form Validation", "Flat-rate deduction must be greater than zero.");
      return;
    }

    const currentUses =
      coupons.find((c) => c.code.toUpperCase() === uppercaseCode)?.usageCount || 0;

    const newCoupon: Coupon = {
      code: uppercaseCode,
      target: formTarget,
      type: formType,
      value: Number(formValue),
      isActive: formIsActive,
      usageCount: currentUses,
      maxUses: formMaxUses ? Number(formMaxUses) : undefined,
      minOrderAmount: formMinOrder ? Number(formMinOrder) : undefined,
      minQuantity: formMinQty ? Number(formMinQty) : undefined,
      conditionLogic: formMinOrder && formMinQty ? formConditionLogic : "all",
      applyToExpress: formTarget === "shipping" ? formApplyToExpress : false,
      expiresAt: formExpires ? new Date(formExpires).toISOString() : undefined,
    };

    adminService.saveCoupon(newCoupon);

    if (user) {
      const isNew = !coupons.some((c) => c.code.toUpperCase() === uppercaseCode);
      SecurityLogger.logAuditEvent(
        { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
        isNew ? "COUPON_CREATE" : "COUPON_UPDATE",
        `Coupon [${uppercaseCode}] - ${formatCouponOfferLabel(newCoupon)}`,
        isNew ? "None" : "Exists",
        JSON.stringify(newCoupon),
      );
    }

    showToast.success(
      "Coupon Saved",
      `Code ${uppercaseCode} (${formatCouponOfferLabel(newCoupon)}) saved & synced.`,
    );
    setIsEditing(false);
    loadCoupons();
  };

  const handleDeleteCoupon = (code: string) => {
    if (confirm(`Are you sure you want to permanently delete coupon ${code}?`)) {
      adminService.deleteCoupon(code);

      if (user) {
        SecurityLogger.logAuditEvent(
          { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
          "COUPON_DELETE",
          `Coupon [${code}]`,
          "Active Coupon Parameters",
          "Deleted",
        );
      }

      showToast.success("Coupon Deleted", `Discount code ${code} was removed from database.`);
      loadCoupons();
    }
  };

  const handleToggleActive = (coupon: Coupon) => {
    const updated: Coupon = {
      ...coupon,
      isActive: !coupon.isActive,
    };
    adminService.saveCoupon(updated);

    if (user) {
      SecurityLogger.logAuditEvent(
        { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
        "COUPON_TOGGLE_ACTIVE",
        `Coupon [${coupon.code}]`,
        coupon.isActive ? "Active" : "Inactive",
        updated.isActive ? "Active" : "Inactive",
      );
    }

    showToast.info(
      `Coupon ${updated.isActive ? "Activated" : "Deactivated"}`,
      `Code ${coupon.code} is now ${updated.isActive ? "redeemable" : "suspended"}.`,
    );
    loadCoupons();
  };

  const isFreeDeliveryMode =
    formTarget === "shipping" && formType === "percentage" && Number(formValue) === 100;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-hairline pb-4">
        <div>
          <h3 className="font-display text-xl text-bone">Platform Coupons &amp; Delivery Offers</h3>
          <p className="text-[10px] text-bone/45 tracking-wider mt-1 uppercase font-mono">
            Create flexible order &amp; delivery-fee discounts (by amount or item quantity)
          </p>
        </div>
        {!isEditing && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleOpenCreate("free_shipping")}
              className="flex items-center gap-2 px-4 py-2 border border-emerald/45 text-emerald hover:bg-emerald/15 text-[10px] tracking-widest uppercase transition-colors cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" /> Free Delivery Coupon (₹0)
            </button>
            <button
              type="button"
              onClick={() => handleOpenCreate("order")}
              className="flex items-center gap-2 px-4 py-2 bg-emerald border border-emerald hover:bg-forest text-bone text-[10px] tracking-widest uppercase transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Create New Code
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-bone/45 font-mono text-xs">
          Loading coupons from Supabase...
        </div>
      ) : isEditing ? (
        <form
          onSubmit={handleSaveCoupon}
          className="border border-hairline bg-charcoal/40 p-6 md:p-8 space-y-6 max-w-2xl animate-fade-in"
        >
          <p className="eyebrow text-emerald mb-4 flex items-center gap-1.5">
            <Tag className="w-4 h-4" /> Flexible Coupon Builder
          </p>

          {/* Offer Target Switch */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormTarget("order")}
              className={`p-3 border text-left transition-colors cursor-pointer ${
                formTarget === "order"
                  ? "border-emerald bg-emerald/15 text-bone"
                  : "border-hairline text-bone/60 hover:text-bone"
              }`}
            >
              <p className="text-[10px] uppercase tracking-widest font-bold">Order Subtotal Offer</p>
              <p className="text-[11px] text-bone/55 mt-0.5">Discount on product prices</p>
            </button>
            <button
              type="button"
              onClick={() => setFormTarget("shipping")}
              className={`p-3 border text-left transition-colors cursor-pointer ${
                formTarget === "shipping"
                  ? "border-emerald bg-emerald/15 text-bone"
                  : "border-hairline text-bone/60 hover:text-bone"
              }`}
            >
              <p className="text-[10px] uppercase tracking-widest font-bold flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-emerald" /> Delivery Fee Offer
              </p>
              <p className="text-[11px] text-bone/55 mt-0.5">Reduce shipping or set to ₹0</p>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="block">
              <span className="eyebrow text-bone/55 block mb-2">Coupon Code Name</span>
              <input
                type="text"
                required
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                placeholder={formTarget === "shipping" ? "E.G. FREEDEL" : "E.G. HARVEST25"}
                className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone tracking-wider uppercase font-mono"
              />
            </label>

            <label className="block">
              <span className="eyebrow text-bone/55 block mb-2">Discount Type</span>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as "percentage" | "flat")}
                className="w-full bg-charcoal border border-hairline text-bone text-xs px-2.5 py-2.5 outline-none focus:border-emerald"
              >
                <option value="percentage">
                  {formTarget === "shipping"
                    ? "Percentage Off Delivery (% — 100% = ₹0)"
                    : "Percentage Off (%)"}
                </option>
                <option value="flat">
                  {formTarget === "shipping" ? "Flat INR Off Delivery (₹)" : "Flat Price Off (₹)"}
                </option>
              </select>
            </label>

            <div className="space-y-2">
              <label className="block">
                <span className="eyebrow text-bone/55 block mb-2">
                  Discount Value{" "}
                  {formType === "percentage" ? "(% — use 100 for Free Delivery ₹0)" : "(INR ₹)"}
                </span>
                <input
                  type="number"
                  required
                  min={1}
                  max={formType === "percentage" ? 100 : undefined}
                  value={formValue}
                  onChange={(e) => setFormValue(Number(e.target.value))}
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone font-mono"
                />
              </label>
              {formTarget === "shipping" && !isFreeDeliveryMode && (
                <button
                  type="button"
                  onClick={() => {
                    setFormType("percentage");
                    setFormValue(100);
                  }}
                  className="text-[10px] font-mono uppercase tracking-wider text-emerald hover:underline cursor-pointer"
                >
                  Set 100% Off Delivery Fee (Makes Shipping ₹0) →
                </button>
              )}
            </div>

            <label className="block">
              <span className="eyebrow text-bone/55 block mb-2">
                Maximum Redemptions (Optional)
              </span>
              <input
                type="number"
                placeholder="Unlimited Redemptions"
                value={formMaxUses}
                onChange={(e) =>
                  setFormMaxUses(e.target.value !== "" ? Number(e.target.value) : "")
                }
                className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone font-mono"
              />
            </label>
          </div>

          {/* Eligibility Conditions: Amount AND/OR Quantity */}
          <div className="border-t border-hairline pt-5 space-y-4">
            <p className="eyebrow text-bone/60 text-[10px]">
              Eligibility Conditions (Optional Amount &amp; Quantity Rules)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block">
                <span className="eyebrow text-bone/55 block mb-2">Min Order Amount (₹)</span>
                <input
                  type="number"
                  min={0}
                  placeholder="No Minimum ₹"
                  value={formMinOrder}
                  onChange={(e) =>
                    setFormMinOrder(e.target.value !== "" ? Number(e.target.value) : "")
                  }
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone font-mono"
                />
              </label>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-2">Min Item Quantity</span>
                <input
                  type="number"
                  min={0}
                  placeholder="No Minimum Qty"
                  value={formMinQty}
                  onChange={(e) =>
                    setFormMinQty(e.target.value !== "" ? Number(e.target.value) : "")
                  }
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone font-mono"
                />
              </label>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-2">Condition Rule</span>
                <select
                  disabled={!formMinOrder || !formMinQty}
                  value={formConditionLogic}
                  onChange={(e) => setFormConditionLogic(e.target.value as "all" | "any")}
                  className="w-full bg-charcoal border border-hairline text-bone text-xs px-2.5 py-2.5 outline-none focus:border-emerald disabled:opacity-45"
                >
                  <option value="all">Both Amount AND Qty Required</option>
                  <option value="any">Either Amount OR Qty Unlocks</option>
                </select>
              </label>
            </div>

            <label className="block max-w-xs">
              <span className="eyebrow text-bone/55 block mb-2">Expiration Date (Optional)</span>
              <input
                type="date"
                value={formExpires}
                onChange={(e) => setFormExpires(e.target.value)}
                className="w-full bg-charcoal border border-hairline text-bone text-xs px-2.5 py-2 outline-none focus:border-emerald font-mono"
              />
            </label>
          </div>

          <div className="space-y-2.5 pt-2">
            {formTarget === "shipping" && (
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="formApplyToExpress"
                  checked={formApplyToExpress}
                  onChange={(e) => setFormApplyToExpress(e.target.checked)}
                  className="h-4 w-4 accent-emerald cursor-pointer"
                />
                <label
                  htmlFor="formApplyToExpress"
                  className="text-xs text-bone/80 select-none cursor-pointer"
                >
                  Also apply this delivery discount to Express Shipping (uncheck for Standard only)
                </label>
              </div>
            )}

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="formIsActive"
                checked={formIsActive}
                onChange={(e) => setFormIsActive(e.target.checked)}
                className="h-4 w-4 accent-emerald cursor-pointer"
              />
              <label
                htmlFor="formIsActive"
                className="text-xs text-bone/85 select-none cursor-pointer font-medium tracking-wider uppercase"
              >
                Discount active &amp; ready for checkout redemptions
              </label>
            </div>
          </div>

          <div className="flex gap-3 border-t border-hairline pt-6">
            <button
              type="submit"
              className="px-6 py-3 bg-emerald hover:bg-forest text-bone text-[10px] tracking-widest uppercase transition-colors font-bold cursor-pointer"
            >
              Save Coupon
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-6 py-3 border border-hairline hover:border-bone/45 text-bone/70 hover:text-bone text-[10px] tracking-widest uppercase transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="border border-hairline bg-charcoal/20">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-hairline text-bone/45 text-[10px] tracking-wider uppercase bg-charcoal/45">
                  <th className="p-4">Coupon Code</th>
                  <th className="p-4">Applies To</th>
                  <th className="p-4">Offer</th>
                  <th className="p-4">Eligibility Limits</th>
                  <th className="p-4">Redeemed</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {coupons.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-bone/45">
                      No coupon codes exist in database.
                    </td>
                  </tr>
                ) : (
                  coupons.map((coupon) => {
                    const isShipping = coupon.target === "shipping";
                    return (
                      <tr key={coupon.code} className="hover:bg-bone/[0.01]">
                        <td className="p-4 font-mono font-bold text-bone flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-bone/45" />
                          {coupon.code}
                        </td>
                        <td className="p-4 font-mono text-[10px] uppercase">
                          {isShipping ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald/15 text-emerald border border-emerald/30">
                              <Truck className="w-3 h-3" /> Delivery Fee
                            </span>
                          ) : (
                            <span className="text-bone/75">Order Subtotal</span>
                          )}
                        </td>
                        <td className="p-4 font-mono font-semibold text-emerald text-[11px]">
                          {formatCouponOfferLabel(coupon)}
                        </td>
                        <td className="p-4 text-bone/65 text-[11px] space-y-0.5">
                          {coupon.minOrderAmount ? <p>Min Order: ₹{coupon.minOrderAmount}</p> : null}
                          {coupon.minQuantity ? (
                            <p>Min Quantity: {coupon.minQuantity} item(s)</p>
                          ) : null}
                          {coupon.minOrderAmount && coupon.minQuantity ? (
                            <p className="text-[10px] text-emerald font-mono uppercase">
                              Rule:{" "}
                              {coupon.conditionLogic === "any"
                                ? "Amount OR Quantity"
                                : "Amount AND Quantity"}
                            </p>
                          ) : null}
                          {isShipping && coupon.applyToExpress ? (
                            <p className="text-[10px] text-bone/50">Includes Express Shipping</p>
                          ) : null}
                          {coupon.maxUses ? (
                            <p>
                              Max Uses: {coupon.usageCount}/{coupon.maxUses}
                            </p>
                          ) : null}
                          {coupon.expiresAt ? (
                            <p>Expires: {new Date(coupon.expiresAt).toLocaleDateString()}</p>
                          ) : null}
                          {!coupon.minOrderAmount &&
                          !coupon.minQuantity &&
                          !coupon.maxUses &&
                          !coupon.expiresAt ? (
                            <span className="text-bone/40 font-mono text-[10px]">
                              No minimum limits
                            </span>
                          ) : null}
                        </td>
                        <td className="p-4 font-mono text-bone/75 text-[11px]">
                          {coupon.usageCount} times
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleActive(coupon)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[9px] font-bold tracking-wider uppercase rounded-none transition-colors ${
                              coupon.isActive
                                ? "bg-emerald/10 border-emerald/30 text-emerald hover:bg-emerald/20"
                                : "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                            }`}
                          >
                            {coupon.isActive ? (
                              <>
                                <CheckCircle className="w-3 h-3" /> Active
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3" /> Inactive
                              </>
                            )}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => handleOpenEdit(coupon)}
                              className="p-1.5 border border-hairline hover:border-bone/50 text-bone/70 hover:text-bone transition-colors"
                              title="Edit Parameters"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCoupon(coupon.code)}
                              className="p-1.5 border border-hairline hover:border-red-500/40 text-bone/70 hover:text-red-400 transition-colors"
                              title="Delete Coupon"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Storewide Sale Announcement Banner Controls */}
      <form
        onSubmit={handleSaveSaleBanner}
        className="border border-hairline bg-charcoal/30 p-6 md:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h4 className="font-display text-lg text-bone flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-emerald" />
              Storewide Sale Announcement Banner
            </h4>
            <p className="text-[10px] text-bone/45 tracking-wider uppercase font-mono mt-1">
              Show or hide a top sale banner across the entire storefront
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={saleConfig.enabled}
              onChange={(e) => setSaleConfig({ ...saleConfig, enabled: e.target.checked })}
              className="h-4 w-4 accent-emerald"
            />
            <span className="text-[10px] uppercase tracking-widest font-bold text-bone">
              {saleConfig.enabled ? "Sale Banner Live" : "Banner Hidden"}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <label className="block md:col-span-2">
            <span className="eyebrow text-bone/55 block mb-1.5">Announcement Message</span>
            <input
              type="text"
              value={saleConfig.bannerText}
              onChange={(e) => setSaleConfig({ ...saleConfig, bannerText: e.target.value })}
              placeholder="SEASONAL BOTANICAL EDIT · USE CODE ROOT20 FOR 20% OFF"
              className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-xs text-bone"
            />
          </label>
          <label className="block">
            <span className="eyebrow text-bone/55 block mb-1.5">CTA Button Label</span>
            <input
              type="text"
              value={saleConfig.ctaText || ""}
              onChange={(e) => setSaleConfig({ ...saleConfig, ctaText: e.target.value })}
              placeholder="Shop Sale"
              className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-xs text-bone"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald hover:bg-forest text-bone text-[10px] tracking-widest uppercase font-bold transition-colors"
          >
            Save Sale Banner
          </button>
        </div>
      </form>
    </div>
  );
}
