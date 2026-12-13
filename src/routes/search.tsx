import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { shopService } from "@/services/shopService";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { Product } from "@/types";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search — Root" },
      { name: "description", content: "Search the Root collection." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: Search,
});

function Search() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    shopService.getProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  const results = useMemo(
    () =>
      q.trim()
        ? products.filter((p) =>
            (p.name + " " + p.tagline + " " + p.ingredients.join(" ") + " " + p.short)
              .toLowerCase()
              .includes(q.trim().toLowerCase()),
          )
        : products,
    [q, products],
  );

  if (loading) {
    return (
      <div className="pt-40 pb-40 text-center">
        <p className="eyebrow animate-pulse">Scanning formulation archives...</p>
      </div>
    );
  }
  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-10 sm:mb-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Search</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl text-bone leading-[1.02]">
            What are you looking for?
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <div className="mt-8 sm:mt-12 border-b border-hairline pb-4 max-w-2xl">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Try ‘glow’, ‘rose’, ‘shampoo’…"
              className="w-full bg-transparent text-bone text-xl sm:text-2xl md:text-3xl font-display placeholder:text-bone/30 outline-none py-3 sm:py-4"
            />
          </div>
        </Reveal>
      </header>
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        {results.length === 0 ? (
          <p className="text-bone/55">
            Nothing matched.{" "}
            <Link to="/shop" className="link-underline text-bone">
              View the full collection
            </Link>
            .
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {results.map((p) => (
              <ProductCard key={p.slug} product={p} large />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
