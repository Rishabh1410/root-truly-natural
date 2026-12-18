import { createFileRoute } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { Reveal } from "@/components/site/Reveal";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { useHomepageMedia } from "@/hooks/useCmsData";
import { ArticleSchema } from "@/components/site/StructuredData";
import { buildRouteSeo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    buildRouteSeo({
      title: "About Root | Ayurvedic Herbal Skincare Craft India — Root · Truly Natural",
      description:
        "Inspired by Ayurveda and made with care in Pratapgarh, India. 100% pure, plant-based, cruelty-free herbal skincare handcrafted in small batches using traditional Tail Paka and Sneha Paka methods.",
      path: "/about",
      type: "article",
      keywords:
        "about Root Truly Natural, ayurvedic herbal skincare India, Tail Paka Sneha Paka skincare, small batch herbal skincare, handmade natural skincare Pratapgarh",
      image: ASSETS.collection,
    }),
  component: About,
});

function About() {
  const media = useHomepageMedia();

  return (
    <div className="pt-8 sm:pt-12">
      <ArticleSchema
        headline="Inspired by Ayurveda and made with care — Root Herbal Skincare Story"
        description="Root began with ancestral Ayurvedic recipes passed down through generations — 100% pure, plant-based herbal skincare handmade in small batches without harsh chemicals."
      />
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-6 sm:mb-8">
        <Breadcrumbs items={[{ label: "About" }]} dark />
      </section>
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Our Story</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-9xl text-bone leading-[1.02] sm:leading-[0.98] max-w-5xl">
            Inspired by Ayurveda and made with care.
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-14 sm:mt-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <Reveal as="div" className="lg:col-span-6">
          <div className="aspect-[4/5] overflow-hidden">
            <img
              src={media.storyImageUrl || media.heroPosterUrl || ASSETS.collection}
              alt="Root Ayurvedic formulation"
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
              Ages-old formula.
              <br />Found its way back.
            </h2>
          </Reveal>
          <Reveal delay={300}>
            <p className="mt-8 text-bone/75 leading-[1.85] text-lg">
              Root began at a kitchen counter with ingredients that our grandmothers used for ages.
              With the knowledge of Ayurveda and the experience of our ancestors, we made only what
              we always used ourselves.
            </p>
            <p className="mt-6 text-bone/65 leading-[1.85]">
              Today, the studio is bigger, but the batches are still small and handmade. Hence,
              you get the best.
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
            What we stand by.
          </h2>
        </Reveal>
        <div className="mt-10 sm:mt-16 grid md:grid-cols-2 gap-px bg-hairline">
          {[
            [
              "Never compromise on purity (100% Pure)",
              "Only 100% pure plant-based and natural ingredients.",
            ],
            [
              "No harsh chemicals, only plant-based ingredients",
              "Formulated without parabens, sulphates, silicones or synthetics.",
            ],
            ["No Animal Cruelty", "Never tested on animals. Not now. Not ever."],
            ["No Artificial fragrance, scent or ingredients", "Nothing synthetic added — ever."],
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
            Slow, Careful, Traditional Methods.
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-px bg-hairline">
          {[
            {
              n: "I",
              t: "Source",
              d: "100% pure and best-quality ingredients. Even the oils are pressed by us.",
            },
            {
              n: "II",
              t: "Infuse",
              d: "Old Ayurvedic methods are used, such as Tail Paka, Sneha Paka, etc.",
            },
            {
              n: "III",
              t: "Packaging",
              d: "Filled into bottles and jars, sealed, labelled and dispatched within the week.",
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
          <p className="eyebrow mb-6">Our Philosophy</p>
        </Reveal>
        <Reveal delay={100}>
          <p className="font-display text-3xl md:text-4xl text-bone leading-[1.3] italic">
            Care should be gentle and beneficial in the long term without disrupting your natural
            barriers. It shouldn’t be harsh and temporary.
          </p>
        </Reveal>
      </section>
    </div>
  );
}
