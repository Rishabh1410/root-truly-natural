import { Reveal } from "@/components/site/Reveal";
import { ASSETS } from "@/data/products";
import { InstagramTile } from "@/types";
import { useHomepageCopy, useInstagramConfig, useInstagramTiles } from "@/hooks/useCmsData";
import { useContactSettings } from "@/hooks/useContactSettings";

const DEFAULT_INSTAGRAM_TILES: InstagramTile[] = [
  { id: "1", imageUrl: ASSETS.glowFacePack, linkUrl: "https://instagram.com", caption: "" },
  { id: "2", imageUrl: ASSETS.glowDrops, linkUrl: "https://instagram.com", caption: "" },
  { id: "3", imageUrl: ASSETS.collection, linkUrl: "https://instagram.com", caption: "" },
  { id: "4", imageUrl: ASSETS.herbalShampoo, linkUrl: "https://instagram.com", caption: "" },
  { id: "5", imageUrl: ASSETS.collection, linkUrl: "https://instagram.com", caption: "" },
  { id: "6", imageUrl: ASSETS.glowFacePack, linkUrl: "https://instagram.com", caption: "" },
];

export function Instagram() {
  const customTiles = useInstagramTiles();
  const instaConfig = useInstagramConfig();
  const contact = useContactSettings();
  const copy = useHomepageCopy();

  const list = customTiles.length > 0 ? customTiles : DEFAULT_INSTAGRAM_TILES;
  const instaUrl = contact?.instagramUrl || "https://instagram.com";

  const derivedHandle =
    instaConfig?.username?.replace(/^@/, "").trim() ||
    (instaUrl.includes("instagram.com/")
      ? instaUrl.split("instagram.com/")[1]?.replace(/[/?#].*$/, "").trim()
      : "") ||
    "trulyroot";

  return (
    <section className="bg-warm text-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <div className="flex items-end justify-between mb-8 sm:mb-12 gap-6 flex-wrap">
          <div>
            <Reveal>
              <p className="eyebrow text-ink/55 mb-4 sm:mb-6">@{derivedHandle}</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04]">{copy.instagramTitle}</h2>
            </Reveal>
          </div>
          <Reveal delay={200}>
            <a
              href={instaUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-ink text-[11px] tracking-[0.24em] uppercase"
            >
              {copy.instagramCta}
            </a>
          </Reveal>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {list.map((tile, i) => (
            <Reveal
              key={tile.id || i}
              delay={i * 60}
              className="aspect-square overflow-hidden bg-ink/5"
            >
              <a
                href={tile.linkUrl || instaUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full h-full"
              >
                <img
                  src={tile.imageUrl || ASSETS.collection}
                  alt={tile.caption || ""}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
                />
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
