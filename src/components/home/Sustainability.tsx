import { Reveal } from "@/components/site/Reveal";
import { ASSETS } from "@/data/products";
import { useHomepageCopy, useHomepageMedia } from "@/hooks/useCmsData";

export function Sustainability() {
  const media = useHomepageMedia();
  const copy = useHomepageCopy();

  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <Reveal as="div" className="lg:col-span-6">
          <div className="relative w-full overflow-hidden">
            <img
              src={media.sustainabilityImageUrl || ASSETS.collection}
              alt="Root collection"
              loading="lazy"
              decoding="async"
              className="w-full h-auto"
            />
          </div>
        </Reveal>
        <div className="lg:col-span-5 lg:col-start-8">
          <Reveal>
            <p className="eyebrow mb-4 sm:mb-6">{copy.sustainabilityEyebrow}</p>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04] mb-8 sm:mb-10">
              {copy.sustainabilityTitle}
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <ul className="divide-y divide-hairline">
              {copy.sustainabilityItems.map((item, idx) => (
                <li
                  key={`${item.title}-${idx}`}
                  className="py-6 flex items-start justify-between gap-8 group"
                >
                  <div>
                    <p className="font-display text-2xl text-bone group-hover:text-emerald transition-colors duration-300">
                      {item.title}
                    </p>
                    <p className="text-bone/55 mt-1 text-sm">{item.description}</p>
                  </div>
                  <span className="text-emerald font-display text-3xl transition-transform duration-500 ease-out group-hover:rotate-45">
                    ✦
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
