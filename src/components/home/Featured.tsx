import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { ProductCard } from "@/components/site/ProductCard";
import { shopService } from "@/services/shopService";
import { useHomepageCopy } from "@/hooks/useCmsData";
import { Product } from "@/types";

export function Featured() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const copy = useHomepageCopy();

  useEffect(() => {
    shopService.getProducts().then((all) => {
      const featured = all.filter((p) => p.isFeatured);
      const rest = all.filter((p) => !p.isFeatured);
      setFeaturedProducts([...featured, ...rest].slice(0, 4));
    });
  }, []);

  return (
    <section className="bg-ink pb-20 sm:pb-32">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <div className="flex items-end justify-between mb-10 sm:mb-16 gap-6 flex-wrap">
          <div>
            <Reveal>
              <p className="eyebrow mb-4 sm:mb-5">{copy.featuredEyebrow}</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04] max-w-2xl">
                {copy.featuredTitle}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={200}>
            <Link
              to="/shop"
              className="link-underline text-bone text-[11px] tracking-[0.24em] uppercase"
            >
              {copy.featuredCta}
            </Link>
          </Reveal>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-8">
          {featuredProducts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 120}>
              <ProductCard product={p} large />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
