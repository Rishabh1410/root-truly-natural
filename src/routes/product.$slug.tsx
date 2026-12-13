import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { Reveal } from "@/components/site/Reveal";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/site/Button";
import { useCart, useRecent, useWishlist } from "@/store/shop";
import { useEffect, useRef, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { shopService } from "@/services/shopService";
import { Product, ProductVariant } from "@/types";
import { ProductSchema } from "@/components/site/StructuredData";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const product = await shopService.getProduct(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.name} — Root · Truly Natural` },
            { name: "description", content: loaderData.short },
            { property: "og:title", content: `${loaderData.name} — Root · Truly Natural` },
            { property: "og:description", content: loaderData.short },
            { property: "og:image", content: loaderData.image },
            { property: "og:type", content: "product" },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:title", content: `${loaderData.name} — Root · Truly Natural` },
            { name: "twitter:description", content: loaderData.short },
            { name: "twitter:image", content: loaderData.image },
          ],
          links: [{ rel: "canonical", href: `https://trulyroot.com/product/${loaderData.slug}` }],
        }
      : { meta: [] },
  notFoundComponent: () => (
    <div className="pt-40 text-center px-6">
      <h1 className="font-display text-5xl text-bone">Product not found</h1>
      <Link
        to="/shop"
        className="link-underline mt-6 inline-block text-bone/70 text-[11px] tracking-[0.24em] uppercase"
      >
        Shop the Collection
      </Link>
    </div>
  ),
  errorComponent: () => <div className="pt-40 text-center text-bone/60">Something went wrong.</div>,
  component: ProductPage,
});

function ProductPage() {
  const product = Route.useLoaderData();
  const [activeImage, setActiveImage] = useState(0);
  const [tab, setTab] = useState<
    "ingredients" | "benefits" | "directions" | "howToUse" | "shelfLife"
  >("ingredients");
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [addPulseKey, setAddPulseKey] = useState(0);
  const addTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addTimerRef.current) clearTimeout(addTimerRef.current);
    };
  }, []);

  // Dynamic State for Related and Recently Viewed
  const [related, setRelated] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);

  // Variants and SKU Stock selector state
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  const add = useCart((s) => s.add);
  const wishHas = useWishlist((s) => s.items.includes(product.slug));
  const wishToggle = useWishlist((s) => s.toggle);
  const push = useRecent((s) => s.push);
  const recentSlugs = useRecent((s) => s.items);

  // Initialize variant, related, and recent products
  useEffect(() => {
    push(product.slug);
    setActiveImage(0);

    // Default to the first variant if available
    if (product.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    } else {
      setSelectedVariant(null);
    }

    // Load related products dynamically
    shopService.getRelatedProducts(product.slug, 2).then(setRelated);
  }, [product.slug, push, product.variants]);

  // Load recently viewed products dynamically
  useEffect(() => {
    const fetchRecentlyViewed = async () => {
      const all = await shopService.getProducts();
      const filteredRecents = recentSlugs
        .filter((s) => s !== product.slug)
        .map((s) => all.find((p) => p.slug === s))
        .filter(Boolean)
        .slice(0, 3) as Product[];
      setRecent(filteredRecents);
    };
    fetchRecentlyViewed();
  }, [recentSlugs, product.slug]);

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : ([product.image, product.altImage].filter(Boolean) as string[]);

  // Dynamic values based on selected variant
  const currentPrice = selectedVariant ? selectedVariant.price : product.price;
  const currentCompareAt = selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const isOnSale = Boolean(currentCompareAt && currentCompareAt > currentPrice);
  const discountPct = isOnSale
    ? Math.round(((currentCompareAt! - currentPrice) / currentCompareAt!) * 100)
    : 0;
  const saleBadgeLabel = product.saleBadge?.trim() || (isOnSale ? `SAVE ${discountPct}%` : "");
  const currentSku = selectedVariant ? selectedVariant.sku : product.sku || "N/A";
  const currentStock = selectedVariant
    ? selectedVariant.stock
    : product.stock !== undefined
      ? product.stock
      : 20;
  const currentSize = selectedVariant ? selectedVariant.name : product.size;

  const tabContent: Record<typeof tab, React.ReactNode> = {
    ingredients: (
      <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-3">
        {product.ingredients.map((i: string) => (
          <li
            key={i}
            className="flex items-center gap-3 border-b border-hairline py-3 text-bone/85"
          >
            <span className="text-emerald">✦</span>
            {i}
          </li>
        ))}
      </ul>
    ),
    benefits: (
      <ul className="space-y-3">
        {product.benefits.map((b: string) => (
          <li key={b} className="flex gap-4 text-bone/85">
            <span className="text-emerald mt-1">—</span>
            {b}
          </li>
        ))}
      </ul>
    ),
    directions: (
      <ol className="space-y-4">
        {product.directions.map((d: string, i: number) => (
          <li key={d} className="flex gap-5">
            <span className="font-display text-emerald text-xl">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-bone/85">{d}</span>
          </li>
        ))}
      </ol>
    ),
    howToUse: (
      <ol className="space-y-4">
        {product.howToUse.map((d: string, i: number) => (
          <li key={d} className="flex gap-5">
            <span className="font-display text-emerald text-xl">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-bone/85">{d}</span>
          </li>
        ))}
      </ol>
    ),
    shelfLife: <p className="text-bone/85 leading-[1.8]">{product.shelfLife}</p>,
  };

  return (
    <div className="pt-8 sm:pt-12 pb-16 sm:pb-24">
      <ProductSchema productSlug={product.slug} />
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-6 sm:mb-8">
        <Breadcrumbs items={[{ label: "Shop", to: "/shop" }, { label: product.name }]} dark />
      </div>
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-8 lg:gap-16">
        {/* Gallery */}
        <div className="lg:col-span-7 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-[80px_1fr] gap-4">
            <div className="flex lg:flex-col gap-3 order-2 lg:order-1 overflow-x-auto pb-1 lg:pb-0">
              {gallery.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square w-16 sm:w-20 shrink-0 overflow-hidden border ${activeImage === i ? "border-emerald" : "border-hairline opacity-60 hover:opacity-100"}`}
                >
                  <img
                    src={src || ASSETS.collection}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const fallback =
                        product?.category === "hair" ? ASSETS.herbalShampoo : ASSETS.collection;
                      if (!target.src.endsWith(fallback)) {
                        target.src = fallback;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setZoom(true)}
              className="order-1 lg:order-2 relative aspect-[4/5] overflow-hidden bg-warm cursor-zoom-in"
            >
              <img
                src={gallery[activeImage] || product?.image || ASSETS.collection}
                alt={product?.name || "Root Product"}
                fetchPriority="high"
                decoding="async"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const fallback =
                    product?.category === "hair" ? ASSETS.herbalShampoo : ASSETS.collection;
                  if (!target.src.endsWith(fallback)) {
                    target.src = fallback;
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </button>
          </div>
        </div>

        {/* Detail */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start min-w-0">
          <Link to="/shop" className="eyebrow text-bone/55 hover:text-bone">
            ← Shop
          </Link>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04] mt-5 sm:mt-6">
            {product.name}
          </h1>
          <p className="text-bone/55 mt-3 italic">{product.tagline}</p>

          {/* Metadata Bar */}
          <div className="flex flex-wrap gap-4 mt-4 text-[10px] uppercase tracking-widest text-bone/40 font-mono">
            <span>SKU: {currentSku}</span>
            <span>•</span>
            <span
              className={
                currentStock === 0
                  ? "text-red-400 font-bold"
                  : currentStock < 5
                    ? "text-amber-400 font-bold animate-pulse"
                    : "text-emerald font-medium"
              }
            >
              {currentStock === 0
                ? "Out of Stock"
                : currentStock < 5
                  ? `Low Stock: Only ${currentStock} Left`
                  : "In Stock"}
            </span>
          </div>

          <div className="hairline my-8" />
          <p className="text-bone/75 leading-[1.85] text-lg">{product.short}</p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-8 space-y-3">
              <span className="eyebrow text-bone/45 block">Select Option</span>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVariant(v);
                      // Auto switch image if variant provides one
                      if (v.image) {
                        const imgIndex = gallery.indexOf(v.image);
                        if (imgIndex !== -1) setActiveImage(imgIndex);
                      }
                    }}
                    className={`px-5 py-3 border text-[11px] tracking-widest uppercase transition-all duration-300 ${
                      selectedVariant?.id === v.id
                        ? "border-emerald bg-emerald/10 text-bone"
                        : "border-hairline hover:border-bone/40 text-bone/60"
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-3 flex-wrap">
              <p className="font-display text-3xl text-bone">
                ₹{currentPrice.toLocaleString("en-IN")}
              </p>
              {isOnSale && (
                <p className="text-bone/45 text-lg line-through">
                  ₹{currentCompareAt!.toLocaleString("en-IN")}
                </p>
              )}
              {saleBadgeLabel && (
                <span className="bg-emerald/15 border border-emerald/40 text-emerald text-[10px] tracking-[0.2em] uppercase px-2.5 py-1 font-medium">
                  {saleBadgeLabel}
                </span>
              )}
            </div>
            <p className="eyebrow text-bone/55">{currentSize}</p>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center border border-hairline">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-12 h-12 text-bone/70 hover:text-bone"
                disabled={currentStock === 0}
              >
                −
              </button>
              <span className="w-10 text-center text-bone">{currentStock === 0 ? 0 : qty}</span>
              <button
                onClick={() =>
                  setQty((q) => (selectedVariant ? Math.min(currentStock, q + 1) : q + 1))
                }
                className="w-12 h-12 text-bone/70 hover:text-bone"
                disabled={currentStock === 0}
              >
                +
              </button>
            </div>
            <Button
              variant="filled"
              className={`group relative overflow-hidden flex-1 transition-all duration-300 ${
                currentStock === 0
                  ? "opacity-50 cursor-not-allowed"
                  : justAdded
                    ? "bg-forest border-bone/50 shadow-[0_0_24px_-4px_rgba(31,107,71,0.85)] animate-cart-pop"
                    : "hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-10px_rgba(31,107,71,0.75)] active:translate-y-0 active:scale-[0.97]"
              }`}
              disabled={currentStock === 0}
              onClick={() => {
                if (currentStock > 0) {
                  add(product.slug, qty);
                  setJustAdded(true);
                  setAddPulseKey((k) => k + 1);
                  if (addTimerRef.current) clearTimeout(addTimerRef.current);
                  addTimerRef.current = setTimeout(() => {
                    setJustAdded(false);
                  }, 1400);
                }
              }}
            >
              {currentStock > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-bone/20 to-transparent skew-x-[-20deg] transition-transform duration-700 group-hover:translate-x-[350%]"
                />
              )}
              {currentStock === 0 ? (
                <span>Out of Stock</span>
              ) : justAdded ? (
                <span
                  key={addPulseKey}
                  className="relative z-10 inline-flex items-center gap-2 animate-cart-pop"
                >
                  <Check className="w-4 h-4 stroke-[2.2]" />
                  <span>Added to Bag</span>
                </span>
              ) : (
                <span className="relative z-10 inline-flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
                  <span>Add to Bag</span>
                </span>
              )}
            </Button>
          </div>
          <button
            onClick={() => wishToggle(product.slug)}
            className="mt-3 w-full text-center py-4 text-[11px] tracking-[0.24em] uppercase border border-hairline text-bone/80 hover:bg-bone/5"
          >
            {wishHas ? "✓ Saved to Wishlist" : "Add to Wishlist"}
          </button>

          <div className="mt-10 sm:mt-12">
            <div className="flex flex-wrap gap-x-5 sm:gap-x-6 gap-y-2 border-b border-hairline">
              {(
                [
                  ["ingredients", "Ingredients"],
                  ["benefits", "Benefits"],
                  ["directions", "Directions"],
                  ["howToUse", "How To Use"],
                  ["shelfLife", "Shelf Life"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`pb-2.5 whitespace-nowrap text-[11px] tracking-[0.2em] sm:tracking-[0.24em] uppercase transition-colors ${tab === k ? "text-bone border-b border-emerald -mb-px" : "text-bone/45 hover:text-bone/80"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="py-6 sm:py-8 min-h-[160px]">{tabContent[tab]}</div>
          </div>
        </aside>
      </div>

      {/* Reviews */}
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-20 sm:mt-32">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Reviews</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-bone mb-8 sm:mb-12">
            What people are saying.
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-px bg-hairline">
          {[
            { q: "It feels less like skincare and more like a quiet pause.", n: "Ananya R." },
            { q: "Replaced three bottles on my shelf.", n: "Meera S." },
            { q: "Honest products. You can smell the difference.", n: "Kabir J." },
          ].map((r) => (
            <div key={r.n} className="bg-ink p-6 sm:p-10">
              <p className="font-display text-xl sm:text-2xl text-bone leading-snug">“{r.q}”</p>
              <p className="eyebrow mt-5 sm:mt-6">— {r.n}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-12 mt-20 sm:mt-32">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Product FAQ</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-bone mb-8 sm:mb-12">Quietly answered.</h2>
        </Reveal>
        <div className="divide-y divide-hairline border-y border-hairline">
          {[
            {
              q: "Is it suitable for sensitive skin?",
              a: "Yes. Every Root formulation is screened for irritants and made without synthetic fragrance.",
            },
            {
              q: "How long does a bottle last?",
              a: "With regular use, approximately six to eight weeks.",
            },
            {
              q: "Can I use this during pregnancy?",
              a: "Most of our formulations are safe — please consult your physician for specific concerns.",
            },
            {
              q: "How is it shipped?",
              a: "Glass bottles wrapped in recyclable kraft, dispatched within 48 hours of order.",
            },
          ].map((f) => (
            <details key={f.q} className="group py-5 sm:py-6">
              <summary className="flex justify-between items-center gap-4 cursor-pointer list-none">
                <span className="font-display text-xl sm:text-2xl text-bone">{f.q}</span>
                <span className="text-emerald text-2xl transition-transform group-open:rotate-45 shrink-0">
                  +
                </span>
              </summary>
              <p className="mt-4 text-bone/65 leading-[1.8] max-w-2xl">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-20 sm:mt-32">
          <Reveal>
            <p className="eyebrow mb-6">You may also like</p>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} large />
            ))}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-20 sm:mt-32 mb-12 sm:mb-16">
          <p className="eyebrow mb-6">Recently viewed</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {recent.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      {zoom && (
        <div
          role="dialog"
          aria-label="Image zoom"
          onClick={() => setZoom(false)}
          className="fixed inset-0 z-[80] bg-ink/95 flex items-center justify-center p-6 cursor-zoom-out animate-fade-in"
        >
          <img
            src={gallery[activeImage]}
            alt={product.name}
            className="max-h-[90vh] max-w-[90vw] object-contain"
          />
        </div>
      )}
    </div>
  );
}
