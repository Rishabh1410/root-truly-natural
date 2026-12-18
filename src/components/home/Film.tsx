import { Reveal } from "@/components/site/Reveal";
import { ASSETS } from "@/data/products";
import { useFeaturedReel, useHomepageCopy } from "@/hooks/useCmsData";
import { useContactSettings } from "@/hooks/useContactSettings";
import { SmartVideoPlayer } from "@/components/site/SmartVideoPlayer";

export function Film() {
  const settings = useContactSettings();
  const copy = useHomepageCopy();

  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 mb-10 sm:mb-14">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow mb-4 sm:mb-6">{copy.filmEyebrow}</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04]">
                {copy.filmTitle}
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 self-end">
            <Reveal delay={200}>
              <p className="text-bone/65 leading-[1.8]">{copy.filmSubtitle}</p>
            </Reveal>
          </div>
        </div>
        <Reveal delay={150}>
          <FilmPlayer />
        </Reveal>
        {settings.instagramUrl && (
          <div className="mt-10 text-center">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline inline-block text-bone text-[11px] tracking-[0.24em] uppercase"
            >
              {copy.filmCta}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export function FilmPlayer() {
  const reel = useFeaturedReel();
  const posterSrc = reel?.posterUrl || ASSETS.collection;

  return (
    <div className="relative aspect-[16/9] bg-charcoal overflow-hidden group">
      <SmartVideoPlayer
        src={reel?.videoUrl}
        poster={posterSrc}
        title={reel?.title || "Root Feature Film"}
        autoplay
        muted
        loop
        controls={Boolean(reel?.videoUrl)}
        className="w-full h-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
      <div className="pointer-events-none absolute bottom-6 left-6 right-6 flex items-center justify-between">
        <p className="font-display text-bone text-2xl italic">
          {reel?.title || "Glow Drops"} · {reel?.duration || "03:12"}
        </p>
      </div>
    </div>
  );
}
