import { Reveal } from "@/components/site/Reveal";
import { useHomepageCopy } from "@/hooks/useCmsData";

export function HowToUse() {
  const copy = useHomepageCopy();
  const steps = copy.howToUseSteps;

  return (
    <section className="bg-warm text-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <div className="flex items-end justify-between mb-10 sm:mb-16 gap-6 flex-wrap">
          <div>
            <Reveal>
              <p className="eyebrow text-ink/55 mb-4 sm:mb-6">{copy.howToUseEyebrow}</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] max-w-2xl">
                {copy.howToUseTitle}
              </h2>
            </Reveal>
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-ink/10">
          {steps.map((s, i) => (
            <Reveal key={`${s.numeral}-${i}`} delay={i * 90}>
              <div className="bg-warm p-6 sm:p-10 lg:p-12 h-full">
                <p className="font-display italic text-emerald text-3xl sm:text-4xl mb-6 sm:mb-12">{s.numeral}</p>
                <h3 className="font-display text-2xl mb-3">{s.title}</h3>
                <p className="text-ink/65 text-sm leading-[1.8]">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
