import { useEffect, useRef } from "react";
import { useHomepageCopy } from "@/hooks/useCmsData";

export function Marquee() {
  const copy = useHomepageCopy();
  const items = copy.marqueeItems;
  const itemsKey = items.join("|");
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstGroupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const firstGroup = firstGroupRef.current;
    if (!track || !firstGroup) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      track.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    let groupWidth = firstGroup.getBoundingClientRect().width;
    let offset = 0;
    let rafId = 0;
    let lastTime = performance.now();
    const SPEED_PX_PER_SEC = 82;

    const updateWidth = () => {
      const measured = firstGroup.getBoundingClientRect().width;
      if (measured > 0) {
        groupWidth = measured;
        if (offset >= groupWidth) {
          offset = offset % groupWidth;
        }
      }
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            updateWidth();
          })
        : null;
    ro?.observe(firstGroup);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (groupWidth > 0) {
        offset += SPEED_PX_PER_SEC * dt;
        if (offset >= groupWidth) {
          offset -= groupWidth;
        }
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [itemsKey]);

  return (
    <section className="bg-ink border-y border-hairline py-7 sm:py-8 overflow-hidden select-none">
      <div ref={trackRef} className="flex w-max will-change-transform whitespace-nowrap">
        {[0, 1, 2].map((dup) => (
          <div
            key={dup}
            ref={dup === 0 ? firstGroupRef : undefined}
            aria-hidden={dup > 0 ? true : undefined}
            className="flex shrink-0 items-center"
          >
            {items.map((t, i) => (
              <span
                key={`${dup}-${i}`}
                className="inline-flex items-center font-display text-2xl sm:text-3xl text-bone/45 italic"
              >
                <span>{t}</span>
                <span className="not-italic text-emerald px-6 sm:px-8 text-xl sm:text-2xl">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
