import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { testimonials as defaultTestimonials } from "@/data/products";
import { useTestimonials, useHomepageCopy } from "@/hooks/useCmsData";
import type { Testimonial } from "@/types";

export function Testimonials() {
  const synced = useTestimonials();
  const copy = useHomepageCopy();
  const published = synced.filter((item) => item.isPublished !== false);
  const list: Partial<Testimonial>[] =
    published.length > 0 ? published : defaultTestimonials.map((t, idx) => ({ ...t, id: `def-${idx}` }));

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [lightboxItem, setLightboxItem] = useState<Partial<Testimonial> | null>(null);

  const shouldLoop = list.length > 1;
  const trackItems = shouldLoop ? [...list, ...list] : list;

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !shouldLoop) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    let carry = 0;
    const SPEED_PX_PER_SEC = 36;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current && !lightboxItem) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          carry += SPEED_PX_PER_SEC * dt;
          if (carry >= 1) {
            const step = Math.floor(carry);
            carry -= step;
            el.scrollLeft += step;
            if (el.scrollLeft >= halfWidth) {
              el.scrollLeft -= halfWidth;
            }
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [shouldLoop, list.length, lightboxItem]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxItem]);

  if (list.length === 0) return null;

  const pauseTemporarily = (delayMs = 2400) => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, delayMs);
  };

  const nudgeScroll = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    pauseTemporarily(2600);
    const halfWidth = el.scrollWidth / 2;
    if (shouldLoop && dir === -1 && el.scrollLeft < 340 && halfWidth > 0) {
      el.scrollLeft += halfWidth;
    }
    el.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <section className="bg-warm text-ink py-20 sm:py-28 lg:py-36 overflow-hidden">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <div className="flex items-end justify-between gap-6 mb-10 sm:mb-14">
          <Reveal>
            <p className="eyebrow text-ink/55 mb-3">{copy.testimonialsEyebrow}</p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04]">
              Customer Reviews.
            </h2>
          </Reveal>
          {list.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Scroll reviews left"
                onClick={() => nudgeScroll(-1)}
                className="w-10 h-10 border border-ink/20 hover:border-ink hover:bg-ink hover:text-bone flex items-center justify-center transition-colors duration-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Scroll reviews right"
                onClick={() => nudgeScroll(1)}
                className="w-10 h-10 border border-ink/20 hover:border-ink hover:bg-ink hover:text-bone flex items-center justify-center transition-colors duration-300"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={scrollerRef}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        onTouchStart={() => pauseTemporarily(3000)}
        onPointerDown={() => pauseTemporarily(3000)}
        onWheel={() => pauseTemporarily(2500)}
        className="overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-12 cursor-grab active:cursor-grabbing"
      >
        <div className="flex gap-5 sm:gap-6 w-max items-stretch pb-2">
          {trackItems.map((item, idx) => {
            const isScreenshot = Boolean(item.imageUrl);
            const hasMeta = Boolean(item.name || item.city);

            if (isScreenshot) {
              return (
                <article
                  key={`${item.id || idx}-${idx}`}
                  onClick={() => setLightboxItem(item)}
                  className="w-[260px] sm:w-[300px] md:w-[320px] shrink-0 bg-ink text-bone border border-ink/15 p-3 sm:p-4 flex flex-col justify-between group hover:-translate-y-1 transition-all duration-500 cursor-zoom-in"
                >
                  <div className="relative overflow-hidden bg-charcoal aspect-[4/5]">
                    <img
                      src={item.imageUrl}
                      alt={item.name ? `Review from ${item.name}` : "Customer review screenshot"}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  </div>
                  {(item.quote || hasMeta) && (
                    <div className="pt-3 mt-3 border-t border-hairline">
                      {item.quote && (
                        <p className="text-bone/80 text-xs leading-relaxed line-clamp-2 italic">
                          “{item.quote}”
                        </p>
                      )}
                      {hasMeta && (
                        <p className="eyebrow text-emerald mt-2">
                          — {[item.name, item.city].filter(Boolean).join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            }

            return (
              <article
                key={`${item.id || idx}-${idx}`}
                className="w-[290px] sm:w-[340px] md:w-[380px] shrink-0 bg-ink text-bone border border-ink/15 p-7 sm:p-9 flex flex-col justify-between hover:-translate-y-1 transition-all duration-500"
              >
                <div>
                  <span className="eyebrow text-emerald">
                    {String((idx % list.length) + 1).padStart(2, "0")}
                  </span>
                  <blockquote className="font-display text-2xl sm:text-3xl leading-[1.25] italic mt-5 text-bone">
                    “{item.quote}”
                  </blockquote>
                </div>
                {hasMeta && (
                  <p className="mt-8 pt-4 border-t border-hairline eyebrow text-bone/60">
                    — {[item.name, item.city].filter(Boolean).join(", ")}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {lightboxItem?.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-xl w-full bg-charcoal border border-hairline p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close review preview"
              onClick={() => setLightboxItem(null)}
              className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center border border-hairline text-bone/75 hover:text-bone hover:border-bone transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.name ? `Review from ${lightboxItem.name}` : "Customer review screenshot"}
              className="w-full max-h-[75vh] object-contain bg-ink"
            />
            {(lightboxItem.quote || lightboxItem.name || lightboxItem.city) && (
              <div className="pt-4 mt-4 border-t border-hairline text-bone">
                {lightboxItem.quote && <p className="text-sm italic text-bone/85">“{lightboxItem.quote}”</p>}
                {(lightboxItem.name || lightboxItem.city) && (
                  <p className="eyebrow text-emerald mt-2">
                    — {[lightboxItem.name, lightboxItem.city].filter(Boolean).join(", ")}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
