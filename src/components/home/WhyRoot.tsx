import { Reveal } from "@/components/site/Reveal";
import { useHomepageCopy } from "@/hooks/useCmsData";

export function WhyRoot() {
  const copy = useHomepageCopy();
  const pillars = copy.whyRootPillars;

  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">{copy.whyRootEyebrow}</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04] max-w-3xl mb-12 sm:mb-20">
            {copy.whyRootTitle}
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 border-t border-hairline">
          {pillars.map((p, i) => (
            <Reveal key={`${p.number}-${i}`} delay={i * 70}>
              <div className="border-b border-hairline md:border-r p-6 sm:p-10 lg:p-12 h-full group hover:bg-charcoal/50 transition-all duration-500 ease-out">
                <div className="flex items-baseline justify-between mb-8">
                  <span className="font-display text-2xl text-emerald transition-transform duration-500 group-hover:translate-x-0.5">
                    {p.number}
                  </span>
                  <span className="h-px w-8 bg-bone/20 group-hover:w-16 group-hover:bg-emerald transition-all duration-500 ease-out" />
                </div>
                <h3 className="font-display text-3xl text-bone mb-3 transition-colors duration-300 group-hover:text-emerald">
                  {p.title}
                </h3>
                <p className="text-bone/60 text-sm leading-[1.8]">{p.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
