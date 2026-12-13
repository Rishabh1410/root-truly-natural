import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { useState, useEffect, useMemo } from "react";
import { shopService } from "@/services/shopService";
import { Product } from "@/types";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop Natural Skincare & Hair Care — Root · Truly Natural" },
      {
        name: "description",
        content:
          "Shop the complete Root — Truly Natural collection: Glow Drops, Herbal Shampoo, Herbal Hair Oil, and Glow Face Pack. Pure, gentle, honest skincare crafted in small batches.",
      },
      { property: "og:title", content: "Shop the Root Collection — Truly Natural" },
      {
        property: "og:description",
        content: "Pure, gentle, honest organic botanical skincare made by hand in small batches.",
      },
      { property: "og:url", content: "https://trulyroot.com/shop" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Shop the Root Collection — Truly Natural" },
      {
        name: "twitter:description",
        content: "Pure, gentle, honest skincare made by hand in small batches.",
      },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/shop" }],
  }),
  component: Shop,
});

function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filter and pagination states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [collection, setCollection] = useState<string>("all");
  const [sort, setSort] = useState<
    "newest" | "price-asc" | "price-desc" | "name-asc" | "name-desc"
  >("newest");
  const [page, setPage] = useState(1);
  const limit = 6; // Beautiful paging of 6 items per page

  // Load full catalog once (and on catalog changes) to hide empty categories/collections dynamically
  useEffect(() => {
    let active = true;
    const loadCatalog = () => {
      shopService.getProducts().then((all) => {
        if (active) setCatalogProducts(all);
      });
    };
    loadCatalog();
    window.addEventListener("storage", loadCatalog);
    window.addEventListener("root-products-change", loadCatalog);
    return () => {
      active = false;
      window.removeEventListener("storage", loadCatalog);
      window.removeEventListener("root-products-change", loadCatalog);
    };
  }, []);

  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of catalogProducts) {
      const cat = String(p.category || "").trim().toLowerCase();
      if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    const preferredOrder = ["face", "hair", "body"];
    const ordered = preferredOrder.filter((c) => (counts.get(c) || 0) > 0);
    const extras = Array.from(counts.keys())
      .filter((c) => !preferredOrder.includes(c) && (counts.get(c) || 0) > 0)
      .sort();
    return ["all", ...ordered, ...extras];
  }, [catalogProducts]);

  const availableCollections = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of catalogProducts) {
      for (const c of p.collections || []) {
        const slug = String(c || "").trim().toLowerCase();
        if (slug) counts.set(slug, (counts.get(slug) || 0) + 1);
      }
    }
    const known = [
      { slug: "bestsellers", label: "Bestsellers" },
      { slug: "glow-series", label: "Glow Series" },
      { slug: "new-arrivals", label: "New Arrivals" },
    ];
    const items = known.filter((item) => (counts.get(item.slug) || 0) > 0);
    const extras = Array.from(counts.keys())
      .filter((s) => !known.some((k) => k.slug === s) && (counts.get(s) || 0) > 0)
      .sort()
      .map((s) => ({
        slug: s,
        label: s
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
      }));
    return [...items, ...extras];
  }, [catalogProducts]);

  useEffect(() => {
    if (catalogProducts.length === 0) return;
    if (category !== "all" && !availableCategories.includes(category)) {
      setCategory("all");
      setPage(1);
    }
    if (
      collection !== "all" &&
      !availableCollections.some((item) => item.slug === collection)
    ) {
      setCollection("all");
      setPage(1);
    }
  }, [catalogProducts.length, availableCategories, availableCollections, category, collection]);

  // Fetch products whenever filters or pagination states change
  useEffect(() => {
    let active = true;
    const fetchFilteredProducts = async () => {
      setLoading(true);
      const data = await shopService.getQueriedProducts({
        search: search || undefined,
        category: category !== "all" ? category : undefined,
        collection: collection !== "all" ? collection : undefined,
        sort,
        page,
        limit,
      });

      if (active) {
        setProducts(data.products);
        setTotal(data.total);
        setTotalPages(data.pages);
        setLoading(false);
      }
    };

    fetchFilteredProducts();
    return () => {
      active = false;
    };
  }, [search, category, collection, sort, page]);

  // Reset page when search or filters change
  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setPage(1);
  };

  const handleCollectionChange = (coll: string) => {
    setCollection(coll);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSort(e.target.value as "newest" | "price-asc" | "price-desc" | "name-asc" | "name-desc");
    setPage(1);
  };

  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-10 sm:mb-12">
        <Breadcrumbs items={[{ label: "Shop" }]} dark className="mb-6 sm:mb-8" />
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">The Collection</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-bone leading-[1.05] max-w-3xl">
            Everything we make, made with care.
          </h1>
        </Reveal>

        {/* Dynamic Filters Bar */}
        <Reveal delay={200}>
          <div className="mt-12 space-y-6 border-b border-hairline pb-6">
            {/* Main Category Tabs (only show sections that currently have products) */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              {availableCategories.map((f) => (
                <button
                  key={f}
                  onClick={() => handleCategoryChange(f)}
                  className={`text-[11px] tracking-[0.24em] uppercase transition-colors font-medium ${
                    category === f
                      ? "text-bone border-b border-bone pb-1"
                      : "text-bone/40 hover:text-bone/70"
                  }`}
                >
                  {f === "all" ? "All" : f}
                </button>
              ))}

              <span className="md:ml-auto text-bone/40 text-[10px] tracking-[0.2em] uppercase font-mono">
                Showing {products.length} of {total} {total === 1 ? "Item" : "Items"}
              </span>
            </div>

            {/* Sub-Filters: Collections, Search, Sort */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 items-center">
              {/* Search Bar */}
              <div className="md:col-span-5 relative">
                <input
                  type="text"
                  placeholder="Search catalog, ingredients..."
                  value={search}
                  onChange={handleSearchChange}
                  className="w-full bg-transparent border-b border-hairline focus:border-bone/60 outline-none pb-2 text-[11px] tracking-wider text-bone transition-colors placeholder-bone/25 uppercase"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-0 top-0 text-[10px] text-bone/40 hover:text-bone"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Collection Dropdown */}
              <div className="md:col-span-3 flex items-center gap-2">
                <span className="text-bone/30 text-[9px] tracking-widest uppercase font-mono">
                  Collection:
                </span>
                <select
                  value={collection}
                  onChange={(e) => handleCollectionChange(e.target.value)}
                  className="bg-charcoal text-bone text-[10px] tracking-wider uppercase outline-none cursor-pointer border-b border-hairline pb-1 hover:border-bone/50 transition-colors"
                >
                  <option value="all">All Collections</option>
                  {availableCollections.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sorting */}
              <div className="md:col-span-4 md:text-right flex items-center md:justify-end gap-2">
                <span className="text-bone/30 text-[9px] tracking-widest uppercase font-mono">
                  Sort by:
                </span>
                <select
                  value={sort}
                  onChange={handleSortChange}
                  className="bg-charcoal text-bone text-[10px] tracking-wider uppercase outline-none cursor-pointer border-b border-hairline pb-1 hover:border-bone/50 transition-colors"
                >
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>
          </div>
        </Reveal>
      </header>

      {/* Grid Display */}
      {loading ? (
        <div className="mx-auto max-w-[1500px] px-6 lg:px-12 py-24 text-center">
          <p className="eyebrow animate-pulse">Gathering catalog...</p>
        </div>
      ) : (
        <>
          <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {products.map((p, i) => (
              <Reveal key={p.slug} delay={i * 50}>
                <ProductCard product={p} large />
              </Reveal>
            ))}
          </div>

          {products.length === 0 && (
            <p className="text-center text-bone/50 mt-20">
              No products found matching your active criteria.{" "}
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setCollection("all");
                  setSort("newest");
                }}
                className="link-underline font-medium uppercase text-bone"
              >
                Clear all filters
              </button>
              .
            </p>
          )}

          {/* Elegant Minimalist Pagination */}
          {totalPages > 1 && (
            <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-14 sm:mt-16 pt-8 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className={`text-[10px] tracking-widest uppercase transition-all ${
                  page === 1 ? "text-bone/20 cursor-not-allowed" : "text-bone/65 hover:text-bone"
                }`}
              >
                ← Previous Page
              </button>

              <div className="flex gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-6 h-6 rounded-full text-[10px] font-mono flex items-center justify-center transition-all ${
                      page === p
                        ? "bg-bone text-charcoal font-bold"
                        : "text-bone/45 hover:text-bone hover:bg-bone/5"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className={`text-[10px] tracking-widest uppercase transition-all ${
                  page === totalPages
                    ? "text-bone/20 cursor-not-allowed"
                    : "text-bone/65 hover:text-bone"
                }`}
              >
                Next Page →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
