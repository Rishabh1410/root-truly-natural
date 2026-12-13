import { useState, useEffect } from "react";
import { Product, ProductVariant, ShippingConfig } from "@/types";
import { shopService } from "@/services/shopService";
import { adminService } from "@/services/adminService";
import { useAuth } from "@/hooks/useAuth";
import { SecurityLogger } from "@/lib/security";
import { showToast } from "@/lib/toast";
import { ASSETS } from "@/data/products";
import { ProductImageUpload } from "./ProductImageUpload";
import { Truck, Save } from "lucide-react";

interface InventoryManagerProps {
  onBack: () => void;
}

export function InventoryManager({ onBack }: InventoryManagerProps) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // View states: 'list' | 'add' | 'edit'
  const [view, setView] = useState<"list" | "add" | "edit">("list");
  const [editingProductSlug, setEditingProductSlug] = useState<string | null>(null);

  // Order-level Delivery Fee Settings (single fee per order, never per product)
  const [shippingConfig, setShippingConfig] = useState<ShippingConfig>(() =>
    adminService.getShippingConfig(),
  );

  // Form states
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [price, setPrice] = useState(1000);
  const [compareAtPrice, setCompareAtPrice] = useState<number | "">("");
  const [saleBadge, setSaleBadge] = useState("");
  const [size, setSize] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [short, setShort] = useState("");
  const [benefitsText, setBenefitsText] = useState(""); // One per line
  const [ingredientsText, setIngredientsText] = useState(""); // One per line
  const [directionsText, setDirectionsText] = useState(""); // One per line
  const [howToUseText, setHowToUseText] = useState(""); // One per line
  const [shelfLife, setShelfLife] = useState("");
  const [category, setCategory] = useState("face");
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState(20);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [collectionsText, setCollectionsText] = useState("new-arrivals"); // Comma separated list of collections

  // Variants form state
  const [variants, setVariants] = useState<Omit<ProductVariant, "id">[]>([]);

  // Local states for adding a new variant row
  const [newVarName, setNewVarName] = useState("");
  const [newVarSku, setNewVarSku] = useState("");
  const [newVarPrice, setNewVarPrice] = useState(1000);
  const [newVarStock, setNewVarStock] = useState(10);

  // Load all products
  const fetchProducts = async () => {
    setLoading(true);
    const data = await shopService.getProducts();
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
    setShippingConfig(adminService.getShippingConfig());
  }, []);

  const handleSaveShippingConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = adminService.saveShippingConfig(shippingConfig);
    setShippingConfig(saved);
    if (user) {
      SecurityLogger.logAuditEvent(
        { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
        "SHIPPING_CONFIG_UPDATE",
        "Order Delivery Fee",
        "Updated",
        JSON.stringify(saved),
      );
    }
    showToast.success(
      "Delivery Fee Saved",
      saved.deliveryFee > 0
        ? `Single per-order delivery fee set to ₹${saved.deliveryFee}.`
        : "Per-order delivery is set to Free (₹0).",
    );
  };

  // Auto-generate slug and SKU based on product name
  useEffect(() => {
    if (view === "add" && name) {
      const generatedSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setSlug(generatedSlug);

      const initials = name
        .split(" ")
        .map((w) => w[0]?.toUpperCase())
        .filter(Boolean)
        .join("");
      setSku(`${initials || "PROD"}-${size.replace(/\s+/g, "") || "SZ"}`);
    }
  }, [name, size, view]);

  const handleAddVariant = () => {
    if (!newVarName || !newVarSku) {
      alert("Please provide name and SKU for the variant.");
      return;
    }
    setVariants([
      ...variants,
      {
        name: newVarName,
        sku: newVarSku,
        price: Number(newVarPrice),
        stock: Number(newVarStock),
      },
    ]);
    // Reset fields
    setNewVarName("");
    setNewVarSku("");
    setNewVarPrice(price);
    setNewVarStock(10);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, idx) => idx !== index));
  };

  const openAddForm = () => {
    setView("add");
    setSlug("");
    setName("");
    setTagline("");
    setPrice(1000);
    setCompareAtPrice("");
    setSaleBadge("");
    setSize("");
    setImages([]);
    setShort("");
    setBenefitsText("");
    setIngredientsText("");
    setDirectionsText("");
    setHowToUseText("");
    setShelfLife("");
    setCategory("face");
    setSku("");
    setStock(20);
    setIsFeatured(false);
    setIsTrending(false);
    setCollectionsText("new-arrivals");
    setVariants([]);
  };

  const openEditForm = (prod: Product) => {
    setEditingProductSlug(prod.slug);
    setView("edit");

    setSlug(prod.slug);
    setName(prod.name);
    setTagline(prod.tagline);
    setPrice(prod.price);
    setCompareAtPrice(prod.compareAtPrice || "");
    setSaleBadge(prod.saleBadge || "");
    setSize(prod.size);

    // Consolidate images array ensuring prod.image is first
    const existingList: string[] = [];
    if (prod.images && Array.isArray(prod.images) && prod.images.length > 0) {
      existingList.push(...prod.images);
    } else {
      if (prod.image) existingList.push(prod.image);
      if (prod.altImage && !existingList.includes(prod.altImage)) {
        existingList.push(prod.altImage);
      }
    }

    if (existingList.length === 0) {
      existingList.push(
        prod.slug === "herbal-shampoo" ? ASSETS.herbalShampoo : ASSETS.collection,
      );
    }

    if (prod.image && existingList.length > 0 && existingList[0] !== prod.image) {
      const idx = existingList.indexOf(prod.image);
      if (idx !== -1) {
        existingList.splice(idx, 1);
      }
      existingList.unshift(prod.image);
    } else if (prod.image && existingList.length === 0) {
      existingList.push(prod.image);
    }

    setImages(existingList);
    setShort(prod.short || "");
    setBenefitsText((prod.benefits || []).join("\n"));
    setIngredientsText((prod.ingredients || []).join("\n"));
    setDirectionsText((prod.directions || []).join("\n"));
    setHowToUseText((prod.howToUse || []).join("\n"));
    setShelfLife(prod.shelfLife || "");
    setCategory(prod.category);
    setSku(prod.sku || "");
    setStock(prod.stock !== undefined ? prod.stock : 20);
    setIsFeatured(!!prod.isFeatured);
    setIsTrending(!!prod.isTrending);
    setCollectionsText((prod.collections || []).join(", "));
    setVariants(prod.variants || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !name || !price || !size) {
      showToast.error(
        "Required Information",
        "Please fill in all mandatory fields (Name, Slug, Price, Size).",
      );
      return;
    }

    if (images.length === 0) {
      showToast.error("Product Image Required", "Please upload or add at least one product image.");
      const el = document.getElementById("product-media-gallery-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }

    // Process lists
    const benefits = benefitsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const ingredients = ingredientsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const directions = directionsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const howToUse = howToUseText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const collections = collectionsText
      .split(",")
      .map((l) => l.trim().toLowerCase())
      .filter(Boolean);

    const primaryImage = images[0];
    const hoverImage = images[1] || undefined;

    // Format variants with unique IDs
    const finalVariants: ProductVariant[] = variants.map((v, i) => ({
      ...v,
      id: `${slug}-var-${Date.now()}-${i}`,
    }));

    const productPayload: Product = {
      slug,
      name,
      tagline,
      price: Number(price),
      compareAtPrice:
        compareAtPrice && Number(compareAtPrice) > Number(price)
          ? Number(compareAtPrice)
          : undefined,
      saleBadge: saleBadge.trim() || undefined,
      size,
      image: primaryImage,
      altImage: hoverImage,
      short,
      benefits,
      ingredients,
      directions,
      howToUse,
      shelfLife,
      category,
      sku,
      stock: Number(stock),
      isFeatured,
      isTrending,
      collections,
      variants: finalVariants,
      images,
    };

    if (view === "add") {
      const result = await shopService.createProduct(productPayload);
      if (result) {
        showToast.success(
          "Formulation Created",
          `Successfully saved "${result.name}" with ${images.length} image${images.length > 1 ? "s" : ""}.`,
        );
        if (user) {
          SecurityLogger.logAuditEvent(
            { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
            "PRODUCT_CREATE",
            `Product [${result.slug}] - ${name}`,
            "None",
            JSON.stringify(productPayload),
          );
        }
        setView("list");
        fetchProducts();
      }
    } else if (view === "edit" && editingProductSlug) {
      const result = await shopService.updateProduct(editingProductSlug, productPayload);
      if (result) {
        showToast.success(
          "Formulation Updated",
          `Successfully updated "${result.name}" with ${images.length} image${images.length > 1 ? "s" : ""}.`,
        );
        if (user) {
          SecurityLogger.logAuditEvent(
            { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
            "PRODUCT_UPDATE",
            `Product [${slug}] - ${name}`,
            "Existing Formulation Parameters",
            JSON.stringify(productPayload),
          );
        }
        setView("list");
        fetchProducts();
      }
    }
  };

  const handleDelete = async (targetSlug: string, name: string) => {
    if (
      confirm(
        `Are you absolutely sure you want to delete "${name}" from the active catalog? This cannot be undone.`,
      )
    ) {
      const success = await shopService.deleteProduct(targetSlug);
      if (success) {
        if (user) {
          SecurityLogger.logAuditEvent(
            { id: user.id, email: user.email, fullName: user.fullName || "Admin", role: "admin" },
            "PRODUCT_DELETE",
            `Product [${targetSlug}] - ${name}`,
            "Active Catalog Item",
            "Deleted",
          );
        }
        fetchProducts();
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-hairline">
        <div>
          <button
            onClick={onBack}
            className="text-bone/55 hover:text-bone text-[10px] tracking-widest uppercase mb-2 block"
          >
            ← Back to Account Profile
          </button>
          <h2 className="font-display text-3xl text-bone">
            {view === "list" && "Inventory Management"}
            {view === "add" && "Add New Formulation"}
            {view === "edit" && `Modify: ${name}`}
          </h2>
        </div>

        {view === "list" && (
          <button
            onClick={openAddForm}
            className="px-5 py-3 bg-emerald hover:bg-forest text-bone text-[11px] tracking-widest uppercase font-medium transition-all duration-300"
          >
            + Create Formulation
          </button>
        )}

        {view !== "list" && (
          <button
            onClick={() => setView("list")}
            className="px-5 py-3 bg-charcoal border border-hairline hover:border-bone/45 text-bone text-[11px] tracking-widest uppercase transition-all duration-300"
          >
            Cancel Form
          </button>
        )}
      </div>

      {/* List view of active formulations */}
      {view === "list" && (
        <>
          {/* Single Per-Order Delivery Fee Controls (Only in Inventory) */}
          <form
            onSubmit={handleSaveShippingConfig}
            className="border border-emerald/25 bg-charcoal/40 p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-hairline pb-3">
              <div>
                <h3 className="font-display text-xl text-bone flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald" />
                  Order Delivery Fee (Single Flat Fee Per Order)
                </h3>
                <p className="text-[11px] text-bone/60 mt-0.5">
                  Charged once per order — never multiplied per product or quantity. Leave ₹0 for
                  free delivery. Use <span className="font-mono text-emerald">Coupons</span> to give
                  delivery offers by amount or quantity.
                </p>
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-emerald hover:bg-forest text-bone text-[10px] tracking-widest uppercase font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Delivery Fee
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
              <label className="block">
                <span className="eyebrow text-bone/60 block mb-1.5">
                  Delivery Fee Per Order (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={shippingConfig.deliveryFee}
                  onChange={(e) =>
                    setShippingConfig({
                      ...shippingConfig,
                      deliveryFee: Math.max(0, Number(e.target.value || 0)),
                    })
                  }
                  placeholder="0"
                  className="w-full px-3 py-2 bg-ink border border-hairline text-bone text-xs font-mono focus:border-emerald outline-none"
                />
              </label>

              <label className="block">
                <span className="eyebrow text-bone/60 block mb-1.5">
                  Auto Free Delivery Over Order Total ₹ (0 = Off)
                </span>
                <input
                  type="number"
                  min={0}
                  value={shippingConfig.freeThreshold || 0}
                  onChange={(e) =>
                    setShippingConfig({
                      ...shippingConfig,
                      freeThreshold: Math.max(0, Number(e.target.value || 0)),
                    })
                  }
                  placeholder="0"
                  className="w-full px-3 py-2 bg-ink border border-hairline text-bone text-xs font-mono focus:border-emerald outline-none"
                />
              </label>

              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(shippingConfig.expressEnabled)}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        expressEnabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-emerald"
                  />
                  <span className="text-[11px] text-bone/80">
                    Also offer optional Express Delivery
                  </span>
                </label>
                {shippingConfig.expressEnabled && (
                  <input
                    type="number"
                    min={0}
                    value={shippingConfig.expressFee || 0}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        expressFee: Math.max(0, Number(e.target.value || 0)),
                      })
                    }
                    placeholder="Express Fee Per Order (₹)"
                    className="w-full px-3 py-1.5 bg-ink border border-hairline text-bone text-xs font-mono focus:border-emerald outline-none"
                  />
                )}
              </div>
            </div>
          </form>

          {loading ? (
            <div className="py-20 text-center">
              <p className="eyebrow animate-pulse">Accessing warehouse files...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-hairline p-8">
              <p className="text-bone/50 text-sm">
                No formulations registered. Create your first product above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-hairline bg-ink/40">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-hairline bg-charcoal/80 text-[10px] uppercase tracking-widest text-bone/45 font-mono">
                    <th className="py-4 px-6">Product</th>
                    <th className="py-4 px-4">SKU / Size</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4">Stock</th>
                    <th className="py-4 px-4">Price</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {products.map((prod) => (
                    <tr
                      key={prod.slug}
                      className="hover:bg-bone/[0.02] transition-colors text-sm text-bone/85"
                    >
                      <td className="py-4 px-6 flex items-center gap-4">
                        <img
                          src={prod.image}
                          alt=""
                          className="w-10 h-12 object-cover bg-charcoal shrink-0"
                        />
                        <div>
                          <p className="font-display text-base text-bone">{prod.name}</p>
                          <p className="text-xs text-bone/50 italic">{prod.tagline}</p>
                          <div className="flex gap-2 mt-1">
                            {prod.isFeatured && (
                              <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-emerald/10 border border-emerald/30 text-emerald">
                                Featured
                              </span>
                            )}
                            {prod.isTrending && (
                              <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400">
                                Trending
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs">
                        <p>{prod.sku || "N/A"}</p>
                        <p className="text-bone/40">{prod.size}</p>
                      </td>
                      <td className="py-4 px-4 uppercase text-[11px] tracking-wider text-bone/60">
                        {prod.category}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs">
                        <span
                          className={
                            prod.stock === 0
                              ? "text-red-400 font-bold"
                              : prod.stock && prod.stock < 5
                                ? "text-amber-400 font-bold"
                                : "text-bone"
                          }
                        >
                          {prod.stock !== undefined ? prod.stock : "N/A"}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-display">
                        <span>₹{prod.price.toLocaleString("en-IN")}</span>
                        {prod.compareAtPrice && prod.compareAtPrice > prod.price && (
                          <span className="block text-[11px] text-bone/40 line-through font-sans">
                            ₹{prod.compareAtPrice.toLocaleString("en-IN")}
                          </span>
                        )}
                        {prod.saleBadge && (
                          <span className="inline-block mt-1 text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-emerald/15 border border-emerald/30 text-emerald font-sans">
                            {prod.saleBadge}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        <button
                          onClick={() => openEditForm(prod)}
                          className="px-3 py-1.5 border border-hairline hover:border-bone/50 text-[10px] uppercase tracking-widest text-bone/70 hover:text-bone transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(prod.slug, prod.name)}
                          className="px-3 py-1.5 border border-red-500/20 hover:border-red-500 text-[10px] uppercase tracking-widest text-red-400 hover:text-red-300 transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Form view */}
      {view !== "list" && (
        <form
          onSubmit={handleSave}
          className="space-y-8 max-w-4xl bg-ink/30 p-6 lg:p-10 border border-hairline"
        >
          {/* Main Attributes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Formulation Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Lavender Glow Cream"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm"
                />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Slug (URL string) *</span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. lavender-glow-cream"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone font-mono text-xs transition-colors"
                  disabled={view === "edit"} // Slugs shouldn't be edited once created to preserve links
                />
              </label>
              {view === "add" && slug && products.some((p) => p.slug === slug.trim()) && (
                <div className="mt-2.5 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xs text-xs text-amber-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-amber-100">
                      "{slug}" is already in your catalog.
                    </span>
                    <p className="text-[11px] text-amber-200/70 mt-0.5">
                      Saving will auto-create a unique slug (e.g. <code>{slug}-2</code>), or you can
                      edit the existing formulation directly.
                    </p>
                  </div>
                  {products.find((p) => p.slug === slug.trim()) && (
                    <button
                      type="button"
                      onClick={() => openEditForm(products.find((p) => p.slug === slug.trim())!)}
                      className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-medium whitespace-nowrap text-xs transition-colors rounded-xs border border-amber-500/40"
                    >
                      Edit Existing "{slug}" →
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Sub-tagline (short pitch) *</span>
                <input
                  type="text"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Pure nectar for luminous texture."
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Sale / Selling Price (INR) *</span>
                <input
                  type="number"
                  required
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm font-mono"
                />
              </label>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">MRP / Compare-at (₹)</span>
                <input
                  type="number"
                  min="0"
                  value={compareAtPrice}
                  onChange={(e) =>
                    setCompareAtPrice(e.target.value ? Number(e.target.value) : "")
                  }
                  placeholder="Optional"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm font-mono"
                />
              </label>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Sale Badge</span>
                <input
                  type="text"
                  value={saleBadge}
                  onChange={(e) => setSaleBadge(e.target.value)}
                  placeholder="e.g. 20% OFF"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm"
                />
              </label>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Size (e.g. 50 ml) *</span>
                <input
                  type="text"
                  required
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. 30 ml, 60 g"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm"
                />
              </label>
            </div>

            {/* Product Media Gallery (Multiple Images Upload & Reordering) */}
            <div className="md:col-span-2 py-3 border-t border-b border-hairline my-2">
              <ProductImageUpload images={images} onChange={setImages} />
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Category *</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-charcoal text-bone border-b border-hairline outline-none py-2 focus:border-emerald text-sm uppercase tracking-wider"
                >
                  <option value="face">Face Care</option>
                  <option value="hair">Hair Care</option>
                  <option value="body">Body Care</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Primary SKU</span>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. LGC-50"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone font-mono text-xs transition-colors"
                />
              </label>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Stock Level</span>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value))}
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm font-mono"
                />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Shelf Life</span>
                <input
                  type="text"
                  value={shelfLife}
                  onChange={(e) => setShelfLife(e.target.value)}
                  placeholder="e.g. 12 months from manufacture"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm"
                />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">
                  Collections (Comma separated)
                </span>
                <input
                  type="text"
                  value={collectionsText}
                  onChange={(e) => setCollectionsText(e.target.value)}
                  placeholder="e.g. new-arrivals, bestsellers, glow-series"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-2 text-bone transition-colors text-sm"
                />
              </label>
            </div>

            <div className="md:col-span-2 flex gap-8 py-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-emerald rounded bg-transparent border border-hairline outline-none"
                />
                <span className="eyebrow text-bone/80">Featured Formulation</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="w-4 h-4 accent-emerald rounded bg-transparent border border-hairline outline-none"
                />
                <span className="eyebrow text-bone/80">Trending Formulation</span>
              </label>
            </div>

            {/* Description Textarea */}
            <div className="md:col-span-2">
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Short Description *</span>
                <textarea
                  required
                  value={short}
                  onChange={(e) => setShort(e.target.value)}
                  placeholder="Describe the formulation experience and qualities..."
                  rows={3}
                  className="w-full bg-transparent border border-hairline focus:border-emerald outline-none p-3 text-bone text-sm transition-colors"
                />
              </label>
            </div>
          </div>

          <div className="hairline my-6" />

          {/* List/Bullet textareas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">Key Benefits (One per line)</span>
                <textarea
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  placeholder="Deep hydration&#10;Smoothens fine lines&#10;Evens complexion"
                  rows={4}
                  className="w-full bg-transparent border border-hairline focus:border-emerald outline-none p-3 text-bone text-sm transition-colors"
                />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">
                  Ingredients list (One per line)
                </span>
                <textarea
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="Organic Saffron&#10;Cold-pressed Almond oil&#10;Sandalwood hydrosol"
                  rows={4}
                  className="w-full bg-transparent border border-hairline focus:border-emerald outline-none p-3 text-bone text-sm transition-colors"
                />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">
                  Directions for Use (One per line, numbered sequence)
                </span>
                <textarea
                  value={directionsText}
                  onChange={(e) => setDirectionsText(e.target.value)}
                  placeholder="Apply 3-4 drops after cleansing&#10;Massage gently upward&#10;Follow with SPF"
                  rows={4}
                  className="w-full bg-transparent border border-hairline focus:border-emerald outline-none p-3 text-bone text-sm transition-colors"
                />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="eyebrow text-bone/45 block mb-1">
                  How To Use (One per line, optional notes)
                </span>
                <textarea
                  value={howToUseText}
                  onChange={(e) => setHowToUseText(e.target.value)}
                  placeholder="For optimal results, use every night&#10;Blend with moisturiser for deep gloss"
                  rows={4}
                  className="w-full bg-transparent border border-hairline focus:border-emerald outline-none p-3 text-bone text-sm transition-colors"
                />
              </label>
            </div>
          </div>

          <div className="hairline my-6" />

          {/* Variants section */}
          <div className="space-y-4">
            <h3 className="font-display text-xl text-bone">
              Product Variants (Optional Size overrides)
            </h3>
            <p className="text-bone/50 text-xs">
              Define additional sizes, volumes or quantities with custom pricing, unique SKUs and
              separate stock levels.
            </p>

            {variants.length > 0 && (
              <div className="border border-hairline overflow-x-auto bg-ink/10">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-hairline bg-charcoal text-[9px] uppercase tracking-wider text-bone/45">
                      <th className="py-2.5 px-4">Variant Name</th>
                      <th className="py-2.5 px-4">Variant SKU</th>
                      <th className="py-2.5 px-4">Price (INR)</th>
                      <th className="py-2.5 px-4">Stock Level</th>
                      <th className="py-2.5 px-4 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {variants.map((v, i) => (
                      <tr key={i} className="text-bone/85">
                        <td className="py-2 px-4 uppercase tracking-wider font-medium">{v.name}</td>
                        <td className="py-2 px-4 font-mono">{v.sku}</td>
                        <td className="py-2 px-4">₹{v.price.toLocaleString("en-IN")}</td>
                        <td className="py-2 px-4 font-mono">{v.stock}</td>
                        <td className="py-2 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(i)}
                            className="text-red-400 hover:text-red-300 font-bold uppercase text-[9px] tracking-wider"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Quick add variant row */}
            <div className="border border-hairline p-4 bg-charcoal/20 space-y-4">
              <p className="eyebrow text-emerald text-[9px]">Add a new variant specification</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <label className="block">
                  <span className="text-[9px] uppercase tracking-wider text-bone/45 block mb-1">
                    Size name
                  </span>
                  <input
                    type="text"
                    value={newVarName}
                    onChange={(e) => setNewVarName(e.target.value)}
                    placeholder="e.g. 15 ml"
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[9px] uppercase tracking-wider text-bone/45 block mb-1">
                    Unique SKU
                  </span>
                  <input
                    type="text"
                    value={newVarSku}
                    onChange={(e) => setNewVarSku(e.target.value)}
                    placeholder="e.g. GD-15"
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[9px] uppercase tracking-wider text-bone/45 block mb-1">
                    Price (INR)
                  </span>
                  <input
                    type="number"
                    value={newVarPrice}
                    onChange={(e) => setNewVarPrice(Number(e.target.value))}
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone text-xs font-mono"
                  />
                </label>
                <label className="block">
                  <span className="text-[9px] uppercase tracking-wider text-bone/45 block mb-1">
                    Stock qty
                  </span>
                  <input
                    type="number"
                    value={newVarStock}
                    onChange={(e) => setNewVarStock(Number(e.target.value))}
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone text-xs font-mono"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-4 py-2 bg-bone text-charcoal hover:bg-bone/80 text-[9px] tracking-widest uppercase font-bold transition-colors block"
              >
                + Register Variant Row
              </button>
            </div>
          </div>

          <div className="hairline my-8" />

          {/* Form Actions */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setView("list")}
              className="px-6 py-4 border border-hairline hover:border-bone/50 text-[10px] uppercase tracking-widest text-bone font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-4 bg-emerald hover:bg-forest text-bone text-[10px] uppercase tracking-widest font-semibold transition-all duration-300"
            >
              Save Product & Update Catalog
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
