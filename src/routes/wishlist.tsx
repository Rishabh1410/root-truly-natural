import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { shopService } from "@/services/shopService";
import { useWishlist, useCart, useRecent } from "@/store/shop";
import { LinkButton } from "@/components/site/Button";
import { Reveal } from "@/components/site/Reveal";
import { Product } from "@/types";
import { showToast } from "@/lib/toast";
import { useAuth } from "@/hooks/useAuth";
import {
  Heart,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Clock,
  Sparkles,
  Check,
  Loader2,
  ChevronRight,
  Bookmark,
} from "lucide-react";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — Root" },
      { name: "description", content: "Your curated list of saved Root formulations." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const items = useWishlist((s) => s.items);
  const toggleWishlist = useWishlist((s) => s.toggle);
  const cartAdd = useCart((s) => s.add);
  const recentSlugs = useRecent((s) => s.items);
  const { user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [movingSlug, setMovingSlug] = useState<string | null>(null);

  useEffect(() => {
    shopService.getProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  // Filter products in wishlist
  const saved = useMemo(() => {
    return products.filter((p) => items.includes(p.slug));
  }, [items, products]);

  // Filter recently viewed products (excluding those already in the wishlist for better catalog suggestion)
  const recentlyViewed = useMemo(() => {
    return products
      .filter((p) => recentSlugs.includes(p.slug) && !items.includes(p.slug))
      .sort((a, b) => recentSlugs.indexOf(a.slug) - recentSlugs.indexOf(b.slug));
  }, [recentSlugs, items, products]);

  // Handle Move to Cart
  const handleMoveToCart = (slug: string, name: string) => {
    setMovingSlug(slug);

    setTimeout(() => {
      // 1. Add to Cart
      cartAdd(slug, 1);

      // 2. Remove from Wishlist
      toggleWishlist(slug);

      setMovingSlug(null);

      showToast.success("Moved to bag", `${name} is now in your shopping bag. Ready for checkout.`);
    }, 400);
  };

  // Handle Remove from Wishlist
  const handleRemove = (slug: string, name: string) => {
    toggleWishlist(slug);
    showToast.info("Removed from saved", `${name} has been removed from your curated list.`);
  };

  if (loading) {
    return (
      <div className="pt-40 pb-40 text-center flex flex-col items-center justify-center min-h-[60vh] bg-ink">
        <Loader2 className="animate-spin text-bone/45 w-10 h-10 mb-4" />
        <p className="eyebrow animate-pulse">Recalling saved formulations...</p>
      </div>
    );
  }

  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32 bg-ink min-h-screen">
      {/* Header section */}
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-10 sm:mb-16">
        <Reveal>
          <div className="flex items-center gap-2 mb-4 sm:mb-6">
            <Bookmark className="w-4 h-4 text-emerald" />
            <p className="eyebrow">Curated Collection</p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-4">
            <h1 className="font-display text-4xl sm:text-5xl md:text-7xl text-bone leading-[1.02]">
              Your Wishlist.
            </h1>
            <p className="text-[10px] tracking-widest uppercase text-bone/40">
              {user ? (
                <span className="text-emerald/90 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse"></span>
                  Synced with Profile: {user.email}
                </span>
              ) : (
                <span className="text-bone/50">
                  Guest Wishlist —{" "}
                  <Link to="/account" className="link-underline font-medium text-bone">
                    Sign in
                  </Link>{" "}
                  to sync across devices
                </span>
              )}
            </p>
          </div>
        </Reveal>
      </header>

      {/* Main Wishlist items */}
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-16 sm:mb-24">
        {saved.length === 0 ? (
          <div className="text-center py-20 max-w-md mx-auto border border-dashed border-hairline p-8 bg-charcoal/20">
            <Heart className="w-10 h-10 text-bone/25 mx-auto mb-6 stroke-[1.2]" />
            <p className="text-bone/65 text-sm mb-8 italic">
              Your wishlist is currently a quiet space. Explore our catalog of fresh botanicals to
              curate your personal skincare collection.
            </p>
            <LinkButton to="/shop" variant="filled" className="text-xs">
              Explore the Collection
            </LinkButton>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {saved.map((p) => {
              const inStock = p.stock === undefined || p.stock > 0;
              return (
                <div
                  key={p.slug}
                  className="group bg-charcoal/40 border border-hairline flex flex-col justify-between transition-all duration-300 hover:border-bone/35"
                >
                  <div>
                    {/* Image Header wrapper */}
                    <div className="relative aspect-[4/5] bg-ink overflow-hidden border-b border-hairline">
                      <Link
                        to="/product/$slug"
                        params={{ slug: p.slug }}
                        className="block w-full h-full"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </Link>

                      {/* Stock Badge overlay */}
                      {!inStock && (
                        <span className="absolute top-4 left-4 bg-red-950/85 border border-red-500/30 text-red-300 text-[9px] font-mono uppercase tracking-widest px-2.5 py-1">
                          Temporarily Out of Reserve
                        </span>
                      )}

                      {/* Quick Delete top right */}
                      <button
                        type="button"
                        onClick={() => handleRemove(p.slug, p.name)}
                        className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ink/50 backdrop-blur-sm flex items-center justify-center text-bone/70 hover:text-red-400 hover:bg-ink/85 transition-all"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Metadata body */}
                    <div className="p-6 space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <Link to="/product/$slug" params={{ slug: p.slug }}>
                            <h3 className="font-display text-xl md:text-2xl text-bone hover:text-bone/80 transition-colors">
                              {p.name}
                            </h3>
                          </Link>
                          <p className="text-bone/50 text-xs italic mt-1">{p.tagline}</p>
                        </div>
                        <p className="text-bone/90 font-display text-lg shrink-0 mt-0.5">
                          ₹{p.price.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 text-[10px] tracking-wider uppercase text-bone/40">
                        <span>VOLUME: {p.size}</span>
                        {p.sku && <span>SKU: {p.sku}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="p-6 pt-0 border-t border-hairline/20 mt-4">
                    <button
                      type="button"
                      disabled={!inStock || movingSlug === p.slug}
                      onClick={() => handleMoveToCart(p.slug, p.name)}
                      className={`group w-full py-3.5 border text-[10px] uppercase tracking-[0.2em] font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                        !inStock
                          ? "bg-transparent border-bone/10 text-bone/35 cursor-not-allowed"
                          : movingSlug === p.slug
                            ? "bg-emerald/20 border-emerald text-bone animate-cart-pop"
                            : "bg-bone text-charcoal border-bone hover:bg-transparent hover:text-bone hover:-translate-y-0.5 active:scale-[0.97]"
                      }`}
                    >
                      {movingSlug === p.slug ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Moving to bag...
                        </>
                      ) : !inStock ? (
                        "Out of stock"
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Move to bag
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Viewed formulations bottom section */}
      {recentlyViewed.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-6 lg:px-12 border-t border-hairline/50 pt-20">
          <div className="flex items-center justify-between mb-12">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-bone/45 uppercase tracking-widest text-[10px]">
                <Clock className="w-4 h-4 text-bone/40" />
                <span>Browsing History</span>
              </div>
              <h2 className="font-display text-3xl md:text-4xl text-bone">
                Recently Viewed Formulations
              </h2>
            </div>

            <Link
              to="/shop"
              className="text-[10px] uppercase tracking-[0.2em] text-bone/60 hover:text-bone flex items-center gap-1.5 transition-colors font-medium group"
            >
              <span>View full range</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {recentlyViewed.slice(0, 4).map((p) => {
              const hasInWishlist = items.includes(p.slug);
              return (
                <div
                  key={p.slug}
                  className="bg-charcoal/20 border border-hairline/50 hover:border-hairline p-4 flex flex-col justify-between transition-all duration-300 group"
                >
                  <div>
                    <Link
                      to="/product/$slug"
                      params={{ slug: p.slug }}
                      className="block aspect-[3/4] bg-ink/45 overflow-hidden border border-hairline/40 mb-4"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </Link>

                    <div className="space-y-1">
                      <Link to="/product/$slug" params={{ slug: p.slug }}>
                        <h4 className="font-display text-lg text-bone leading-tight group-hover:text-bone/80 transition-colors">
                          {p.name}
                        </h4>
                      </Link>
                      <p className="text-[10px] tracking-wide text-bone/40 italic">{p.tagline}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-hairline/25 flex items-center justify-between gap-4">
                    <p className="font-mono text-xs text-bone/70">
                      ₹{p.price.toLocaleString("en-IN")}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        toggleWishlist(p.slug);
                        showToast.success(
                          "Added to wishlist",
                          `${p.name} is saved in your saved collection.`,
                        );
                      }}
                      className="text-[10px] tracking-widest uppercase text-emerald hover:text-emerald/80 flex items-center gap-1 font-medium transition-colors"
                    >
                      <Heart className="w-3 h-3 fill-none stroke-[1.8]" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Global call to action if no browsed history and no saved items */}
      {saved.length === 0 && recentlyViewed.length === 0 && (
        <section className="text-center pt-10">
          <p className="text-bone/35 text-[11px] tracking-[0.24em] uppercase mb-4">
            Discover Sincere Care
          </p>
          <div className="flex justify-center gap-6 text-[11px] text-bone/50">
            <Link
              to="/shop"
              className="link-underline font-medium hover:text-bone transition-colors"
            >
              Shop All formulations
            </Link>
            <span>•</span>
            <Link
              to="/shop"
              className="link-underline font-medium hover:text-bone transition-colors"
            >
              Curated Collection
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
