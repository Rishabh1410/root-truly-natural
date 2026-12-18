import { createFileRoute, Link } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Collections — Root · Truly Natural" },
      {
        name: "description",
        content:
          "Curated Root — Truly Natural collections by botanical formulation, ingredient, and season.",
      },
      { property: "og:title", content: "Root Collections — Truly Natural" },
      { property: "og:description", content: "Curated collections — by ingredient, by season." },
      { property: "og:url", content: "https://trulyroot.com/collections" },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/collections" }],
  }),
  component: Collections,
});

const collections = [
  {
    slug: "glow-ritual",
    title: "The Glow Edit",
    count: 3,
    image: ASSETS.collection,
    desc: "Drops, pack, and gentle care — for radiance returned slowly.",
  },
  {
    slug: "everyday-care",
    title: "Everyday Care",
    count: 2,
    image: ASSETS.herbalShampoo,
    desc: "The pure basics, used often.",
  },
  {
    slug: "monsoon-edit",
    title: "Monsoon Edit",
    count: 3,
    image: ASSETS.glowFacePack,
    desc: "Cooling botanicals for warmer months.",
  },
];

function Collections() {
  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-12 sm:mb-20">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Collections</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-bone leading-[1.02] max-w-3xl">
            Curated with care.
          </h1>
        </Reveal>
      </header>
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 space-y-4 sm:space-y-2">
        {collections.map((c, i) => (
          <Reveal key={c.slug} delay={i * 100}>
            <Link
              to="/collections/$slug"
              params={{ slug: c.slug }}
              className="group block bg-charcoal hover:bg-charcoal/80 transition-colors"
            >
              <div className="grid lg:grid-cols-12 items-center">
                <div className="lg:col-span-5 aspect-[4/3] lg:aspect-[5/4] overflow-hidden">
                  <img
                    src={c.image}
                    alt={c.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1400ms]"
                  />
                </div>
                <div className="lg:col-span-7 p-6 sm:p-10 lg:p-16">
                  <p className="eyebrow text-emerald mb-4 sm:mb-6">0{i + 1}</p>
                  <h2 className="font-display text-3xl sm:text-5xl md:text-6xl text-bone leading-[1.05]">
                    {c.title}
                  </h2>
                  <p className="text-bone/65 mt-4 sm:mt-6 max-w-md leading-[1.8]">{c.desc}</p>
                  <p className="mt-6 sm:mt-10 text-bone/50 text-[11px] tracking-[0.24em] uppercase">
                    {c.count} Products · Explore →
                  </p>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
