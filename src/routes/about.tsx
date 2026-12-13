import { createFileRoute } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { Reveal } from "@/components/site/Reveal";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { useHomepageMedia } from "@/hooks/useCmsData";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Root · Truly Natural" },
      {
        name: "description",
        content:
          "Root is a small natural skincare studio in India. Handmade, cold-pressed and stone-ground in small batches.",
      },
      { property: "og:title", content: "About Root — Truly Natural" },
      {
        property: "og:description",
        content:
          "A small studio crafting truly natural skincare. Handmade, cold-pressed, and stone-ground.",
      },
      { property: "og:image", content: ASSETS.collection },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "About Root — Truly Natural" },
      {
        name: "twitter:description",
        content:
          "A small studio crafting truly natural skincare. Handmade, cold-pressed, and stone-ground.",
      },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/about" }],
  }),
  component: About,
});

function About() {
  const media = useHomepageMedia();

  return (
    <div className="pt-8 sm:pt-12">
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-6 sm:mb-8">
        <Breadcrumbs items={[{ label: "About" }]} dark />
      </section>
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Our Story</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-9xl text-bone leading-[1.02] sm:leading-[0.98] max-w-5xl">
            We make things slowly, so they last.
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-14 sm:mt-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <Reveal as="div" className="lg:col-span-6">
          <div className="aspect-[4/5] overflow-hidden">
            <img
              src={media.storyImageUrl || media.heroPosterUrl || ASSETS.collection}
              alt="Root studio"
              className="w-full h-full object-cover"
            />
          </div>
        </Reveal>
        <div className="lg:col-span-5 lg:col-start-8 lg:sticky lg:top-32">
          <Reveal delay={120}>
            <p className="eyebrow mb-6">The Beginning</p>
          </Reveal>
          <Reveal delay={200}>
            <h2 className="font-display text-4xl md:text-5xl text-bone leading-[1.05]">
              A small kitchen.
              <br />A few honest jars.
            </h2>
          </Reveal>
          <Reveal delay={300}>
            <p className="mt-8 text-bone/75 leading-[1.85] text-lg">
              Root began at a kitchen counter, with a single bottle of cold-pressed almond oil and a
              clay pot. We made what our mothers and grandmothers made — and only what we would use
              ourselves.
            </p>
            <p className="mt-6 text-bone/65 leading-[1.85]">
              Today, the studio is bigger and the batches are still small. The recipe — careful,
              slow, honest — has not changed.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-24 sm:mt-40">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Our Promise</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04] max-w-3xl">
            What we will never do.
          </h2>
        </Reveal>
        <div className="mt-10 sm:mt-16 grid md:grid-cols-2 gap-px bg-hairline">
          {[
            ["Never use parabens, sulphates or silicones.", "Not even traces."],
            ["Never test on animals.", "Not now. Not ever."],
            ["Never add what we cannot pronounce.", "If we wouldn't eat it, we won't bottle it."],
            ["Never rush a batch.", "If it needs three weeks, it gets three weeks."],
          ].map(([t, d]) => (
            <div key={t} className="bg-ink p-10 lg:p-14">
              <p className="font-display text-3xl text-bone leading-snug">{t}</p>
              <p className="text-bone/55 mt-3">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-6 lg:px-12 mt-40">
        <Reveal>
          <p className="eyebrow mb-6">Handmade Process</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-display text-5xl md:text-6xl text-bone leading-[1.04] max-w-3xl mb-16">
            Three weeks, four hands.
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-px bg-hairline">
          {[
            {
              n: "I",
              t: "Source",
              d: "Botanicals from farms we have visited. Dried, sorted, weighed by hand.",
            },
            {
              n: "II",
              t: "Infuse",
              d: "Slow infusion in cold-pressed oils over many days. No heat. No haste.",
            },
            {
              n: "III",
              t: "Bottle",
              d: "Filled into glass, sealed, labelled and dispatched within the week.",
            },
          ].map((s) => (
            <div key={s.n} className="bg-ink p-10 lg:p-14">
              <p className="font-display italic text-emerald text-4xl mb-10">{s.n}</p>
              <h3 className="font-display text-3xl text-bone mb-4">{s.t}</h3>
              <p className="text-bone/65 leading-[1.8]">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 lg:px-12 mt-40 mb-16 text-center">
        <Reveal>
          <p className="eyebrow mb-6">Natural Philosophy</p>
        </Reveal>
        <Reveal delay={100}>
          <p className="font-display text-3xl md:text-4xl text-bone leading-[1.3] italic">
            “There is enough in the earth to make us well. The work is to remember it — and then to
            leave it alone.”
          </p>
        </Reveal>
      </section>
    </div>
  );
}
