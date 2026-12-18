import { useHomepageCopy } from "@/hooks/useCmsData";

export function Marquee() {
  const copy = useHomepageCopy();
  const items = copy.marqueeItems;

  return (
    <section className="bg-ink border-y border-hairline py-7 sm:py-8 overflow-hidden select-none">
      <div className="flex w-max marquee whitespace-nowrap hover:[animation-play-state:paused]">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1 ? true : undefined}
            className="flex shrink-0 items-center gap-12 sm:gap-16 pr-12 sm:pr-16"
          >
            {items.map((t, i) => (
              <span
                key={`${dup}-${i}`}
                className="font-display text-2xl sm:text-3xl text-bone/45 hover:text-bone/80 transition-colors duration-500 italic"
              >
                {t} <span className="not-italic text-emerald ml-8 sm:ml-10">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
