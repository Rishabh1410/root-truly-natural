import { createFileRoute } from "@tanstack/react-router";
import { ingredients } from "@/data/products";
import { Reveal } from "@/components/site/Reveal";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { IngredientListSchema } from "@/components/site/StructuredData";
import { buildRouteSeo } from "@/lib/seo";

export const Route = createFileRoute("/ingredients")({
  head: () =>
    buildRouteSeo({
      title: "15 Herbal Skincare Ingredients | Ayurvedic Botanicals — Root · Truly Natural",
      description:
        "Discover the 15 Ayurvedic botanical ingredients used for ages in Root herbal skincare and hair care: Coconut Oil, Sweet Almond Oil, Sesame Oil, Black Seed Oil, Multani Mitti, Chandan, Mulethi, Neem, Rosemary, Methi, Alsi, Curry Leaves, Vegetable Glycerin, Tea Tree Oil & Kalonji.",
      path: "/ingredients",
      keywords:
        "herbal skincare ingredients, ayurvedic skincare botanicals, multani mitti, chandan sandalwood, mulethi, neem, rosemary hair oil, methi fenugreek, kalonji black seed oil, sweet almond oil",
    }),
  component: Ingredients,
});

function Ingredients() {
  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-24">
      <IngredientListSchema />
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-14 sm:mb-24">
        <Breadcrumbs items={[{ label: "Ingredients" }]} dark className="mb-6 sm:mb-8" />
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">The Library</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-9xl text-bone leading-[1.02] sm:leading-[0.98] max-w-5xl">
            The Ingredients used for ages:
          </h1>
        </Reveal>
      </header>
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 divide-y divide-hairline border-y border-hairline">
        {ingredients.map((ing, i) => (
          <Reveal key={ing.name} delay={i * 60}>
            <article className="grid lg:grid-cols-12 gap-6 lg:gap-8 py-10 sm:py-14 group hover:bg-charcoal/30 transition-colors duration-700 px-2">
              <p className="lg:col-span-1 font-display text-2xl sm:text-3xl text-emerald">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h2 className="lg:col-span-3 font-display text-3xl sm:text-4xl md:text-5xl text-bone leading-[1.05]">
                {ing.name}
              </h2>
              <div className="lg:col-span-3">
                <p className="eyebrow mb-2">Purpose</p>
                <p className="text-bone/80">{ing.purpose}</p>
              </div>
              <div className="lg:col-span-3">
                <p className="eyebrow mb-2">Traditional Use</p>
                <p className="text-bone/65 leading-[1.7]">{ing.use}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="eyebrow mb-2">Benefit</p>
                <p className="text-bone/80 leading-[1.7]">{ing.benefit}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
