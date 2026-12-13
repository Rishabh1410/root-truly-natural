import { Link } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { Reveal } from "@/components/site/Reveal";
import { LinkButton } from "@/components/site/Button";
import { useHomepageCopy, useHomepageMedia } from "@/hooks/useCmsData";
import { SmartVideoPlayer } from "@/components/site/SmartVideoPlayer";

export function Hero() {
  const media = useHomepageMedia();
  const copy = useHomepageCopy();

  return (
    <section className="relative min-h-[calc(100svh-4rem)] lg:min-h-[calc(100svh-5rem)] bg-warm overflow-hidden flex items-end pt-8 sm:pt-12 pb-12 sm:pb-16 lg:pb-24">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.06)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1500px] w-full px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-8 sm:gap-10 items-end">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <Reveal>
            <p className="eyebrow text-ink/55 mb-4 sm:mb-8">{copy.heroEyebrow}</p>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="font-display text-ink text-[14vw] sm:text-[13vw] lg:text-[9.5vw] leading-[0.94] tracking-[-0.02em]">
              {copy.heroTitleLine1}
              <br />
              {copy.heroTitleLine2}
              <br />
              <em className="not-italic text-emerald font-display">{copy.heroTitleAccent}</em>
            </h1>
          </Reveal>
          <Reveal delay={300}>
            <p className="mt-6 sm:mt-10 max-w-md text-ink/70 text-base sm:text-lg leading-relaxed">
              {copy.heroSubtitle}
            </p>
          </Reveal>
          <Reveal delay={420}>
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-3">
              <LinkButton to="/shop" variant="warm">
                {copy.heroPrimaryCta}
              </LinkButton>
              <Link
                to="/about"
                className="link-underline text-ink text-[11px] tracking-[0.24em] uppercase self-center px-4"
              >
                {copy.heroSecondaryCta}
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 relative">
          <Reveal delay={200}>
            <div className="relative w-full overflow-hidden bg-charcoal">
              {media.heroType === "video" && media.heroUrl ? (
                <div className="aspect-[4/5] sm:aspect-[16/11] w-full overflow-hidden">
                  <SmartVideoPlayer
                    src={media.heroUrl}
                    poster={media.heroPosterUrl || ASSETS.collection}
                    title={media.heroTitle || "Root Hero Film"}
                    autoplay
                    muted
                    loop
                    controls={false}
                    className="w-full h-full object-cover transition-transform duration-[2000ms] scale-[1.02] hover:scale-[1.05]"
                  />
                </div>
              ) : (
                <img
                  src={media.heroUrl || ASSETS.collection}
                  alt={media.heroTitle || "Root — Truly Natural Botanical Skincare Collection"}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-auto aspect-[3/2] object-cover object-right transition-transform duration-[2000ms] scale-[1.01] hover:scale-[1.04]"
                />
              )}
            </div>
          </Reveal>
          {media.heroTitle && (
            <Reveal delay={500}>
              <div className="sm:absolute sm:-bottom-4 lg:-bottom-6 sm:right-4 lg:right-6 bg-ink text-bone px-4 sm:px-5 py-2.5 sm:py-3 text-[10px] tracking-[0.2em] sm:tracking-[0.24em] uppercase font-mono">
                {media.heroTitle}
              </div>
            </Reveal>
          )}
        </div>
      </div>

      <div className="absolute left-6 lg:left-12 bottom-6 hidden md:flex flex-col items-center gap-3 z-10">
        <span className="eyebrow text-ink/55 [writing-mode:vertical-rl] rotate-180">Scroll</span>
        <div className="relative h-16 w-px bg-ink/20 overflow-hidden">
          <span
            className="absolute inset-x-0 top-0 h-4 bg-ink"
            style={{ animation: "scroll-cue 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>
    </section>
  );
}
