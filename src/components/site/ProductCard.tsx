import { Link } from "@tanstack/react-router";
import { ASSETS, type Product } from "@/data/products";
import { useWishlist } from "@/store/shop";

export function ProductCard({ product, large = false }: { product: Product; large?: boolean }) {
  const has = useWishlist((s) => s.items.includes(product.slug));
  const toggle = useWishlist((s) => s.toggle);
  const isOnSale = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPct = isOnSale
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;
  const badgeText = product.saleBadge?.trim() || (isOnSale ? `${discountPct}% OFF` : "");

  return (
    <div className="group">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="block relative overflow-hidden bg-warm"
        style={{ aspectRatio: large ? "4 / 5" : "3 / 4" }}
      >
        <img
          src={product.image || ASSETS.collection}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            const fallback =
              product.category === "hair" ? ASSETS.herbalShampoo : ASSETS.collection;
            if (!target.src.endsWith(fallback)) {
              target.src = fallback;
            }
          }}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        {badgeText && (
          <span className="absolute top-4 left-4 bg-emerald text-bone text-[9px] tracking-[0.22em] uppercase px-2.5 py-1 font-medium">
            {badgeText}
          </span>
        )}
        <button
          aria-label="Add to wishlist"
          onClick={(e) => {
            e.preventDefault();
            toggle(product.slug);
          }}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ink/40 backdrop-blur-sm flex items-center justify-center text-bone hover:bg-ink/70 transition-colors"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={has ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.4}
          >
            <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
          </svg>
        </button>
      </Link>
      <div className="pt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl text-bone group-hover:text-emerald transition-colors duration-300">
            {product.name}
          </h3>
          <p className="text-bone/55 text-sm mt-1">{product.tagline}</p>
        </div>
        <div className="text-right whitespace-nowrap mt-1">
          <p className="text-bone/90 text-sm">₹{product.price.toLocaleString("en-IN")}</p>
          {isOnSale && (
            <p className="text-bone/40 text-xs line-through">
              ₹{product.compareAtPrice!.toLocaleString("en-IN")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
