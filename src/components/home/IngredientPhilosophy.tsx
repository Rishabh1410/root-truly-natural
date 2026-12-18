import { Reveal } from "@/components/site/Reveal";
import { ingredients } from "@/data/products";
import { useHomepageCopy } from "@/hooks/useCmsData";

export function IngredientPhilosophy() {
  const copy = useHomepageCopy();

  return (
    <section className="bg-warm text-ink py-20 sm:py-28 lg:py-40 overflow-hidden">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 mb-12 sm:mb-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow text-ink/55 mb-4 sm:mb-6">{copy.ingredientsEyebrow}</p>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04]">
                {copy.ingredientsTitleLine1}
                <br />
                <em className="not-italic text-emerald">{copy.ingredientsTitleAccent}</em>
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 self-end">
            <Reveal delay={220}>
              <p className="text-ink/70 leading-[1.8]">
                {copy.ingredientsSubtitle}
              </p>
            </Reveal>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="overflow-x-auto no-scrollbar -mx-4 sm:-mx-6 lg:-mx-12 px-4 sm:px-6 lg:px-12">
          <div className="flex gap-4 sm:gap-6 min-w-min pb-2">
            {ingredients.map((ing, i) => (
              <Reveal key={ing.name} delay={i * 45}>
                <article className="w-[260px] sm:w-[280px] md:w-[320px] shrink-0 bg-ink text-bone p-6 sm:p-8 aspect-[3/4] flex flex-col justify-between border border-transparent hover:border-emerald/35 hover:-translate-y-1 transition-all duration-500 ease-out group">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="eyebrow text-emerald">{String(i + 1).padStart(2, "0")}</span>
                      <span className="h-px w-6 bg-bone/20 group-hover:w-12 group-hover:bg-emerald transition-all duration-500" />
                    </div>
                    <h3 className="font-display text-3xl mt-6 leading-tight">{ing.name}</h3>
                    <p className="text-bone/55 text-xs tracking-[0.18em] uppercase mt-2">
                      {ing.purpose}
                    </p>
                  </div>
                  <div>
                    <p className="text-bone/70 text-sm leading-[1.7]">{ing.use}</p>
                    <div className="hairline my-5" />
                    <p className="text-bone text-sm">{ing.benefit}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
