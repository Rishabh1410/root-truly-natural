import { useState } from "react";
import { Reveal } from "@/components/site/Reveal";
import { testimonials as defaultTestimonials } from "@/data/products";
import { useTestimonials, useHomepageCopy } from "@/hooks/useCmsData";

export function Testimonials() {
  const [i, setI] = useState(0);
  const synced = useTestimonials();
  const copy = useHomepageCopy();
  const list = synced.length > 0 ? synced : defaultTestimonials;
  const safeIndex = list.length > 0 ? i % list.length : 0;
  const t = list[safeIndex] || list[0];

  if (!t) return null;

  return (
    <section className="bg-warm text-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <Reveal>
          <p className="eyebrow text-ink/55 mb-6 sm:mb-10">{copy.testimonialsEyebrow}</p>
        </Reveal>
        <Reveal delay={100}>
          <blockquote
            key={t.name}
            className="font-display text-2xl sm:text-3xl md:text-5xl leading-[1.2] sm:leading-[1.18] italic animate-fade-in"
          >
            “{t.quote}”
          </blockquote>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-10 eyebrow text-ink/55">
            — {t.name}, {t.city}
          </p>
        </Reveal>
        <div className="mt-12 flex justify-center gap-2">
          {list.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Testimonial ${idx + 1}`}
              onClick={() => setI(idx)}
              className={`h-px transition-all duration-500 ${idx === safeIndex ? "w-12 bg-ink" : "w-6 bg-ink/30"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
