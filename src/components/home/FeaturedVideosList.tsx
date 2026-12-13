import { useState } from "react";
import { Reveal } from "@/components/site/Reveal";
import { ASSETS } from "@/data/products";
import { FeaturedVideo } from "@/types";
import { useFeaturedVideos } from "@/hooks/useCmsData";
import { SmartVideoPlayer } from "@/components/site/SmartVideoPlayer";
import { Play } from "lucide-react";

export function FeaturedVideosList() {
  const videos = useFeaturedVideos();
  const [activeVideo, setActiveVideo] = useState<FeaturedVideo | null>(null);

  if (videos.length === 0) return null;

  return (
    <section className="bg-ink pb-20 sm:pb-28 lg:pb-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <Reveal>
          <p className="eyebrow text-bone/45 mb-10 uppercase tracking-[0.24em]">Video Rituals</p>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {videos.map((vid, idx) => (
            <Reveal key={vid.id} delay={idx * 100}>
              <div
                onClick={() => setActiveVideo(vid)}
                className="group cursor-pointer bg-charcoal/30 border border-hairline p-4 transition-all duration-500 hover:border-emerald/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-ink/5 border-b border-hairline pb-4 mb-4">
                  <img
                    src={vid.posterUrl || ASSETS.collection}
                    alt={vid.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1200ms]"
                  />
                  <div className="absolute inset-0 bg-ink/20 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full border border-bone/30 bg-ink/40 backdrop-blur-sm flex items-center justify-center group-hover:border-emerald group-hover:scale-110 transition-all duration-300">
                      <Play className="w-4 h-4 fill-bone text-bone ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 font-mono text-[9px] text-bone bg-black/60 px-2 py-0.5 tracking-wider">
                    {vid.duration || "01:00"}
                  </span>
                </div>
                <h4 className="font-display text-lg text-bone group-hover:text-emerald transition-colors">
                  {vid.title}
                </h4>
                {vid.description && (
                  <p className="text-[11px] text-bone/60 leading-relaxed mt-1">{vid.description}</p>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        {/* Immersive Video Player Modal (MP4, WebM, YouTube, Vimeo, Cloudflare/Bunny Stream) */}
        {activeVideo && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 md:p-8 backdrop-blur-sm"
            onClick={() => setActiveVideo(null)}
          >
            <div
              className="relative w-full max-w-4xl bg-charcoal aspect-[16/9]"
              onClick={(e) => e.stopPropagation()}
            >
              <SmartVideoPlayer
                src={activeVideo.videoUrl}
                poster={activeVideo.posterUrl || ASSETS.collection}
                title={activeVideo.title}
                autoplay
                muted={false}
                loop={false}
                controls
                fallbackText={
                  activeVideo.description ||
                  "Configure a video URL (YouTube, Vimeo, Stream, or MP4) in Admin → Homepage Content."
                }
              />
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="absolute -top-10 right-0 text-bone text-xs uppercase tracking-widest hover:text-emerald font-bold"
              >
                Close ×
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
