/**
 * Resolves video URLs from external platforms (YouTube, Vimeo, Stream/iframe embeds)
 * as well as direct .mp4/.webm files so Hero, Film, and Craft Films work with any link.
 */

export interface ResolvedVideoSource {
  kind: "embed" | "native";
  src: string;
}

export function resolveVideoSource(
  rawUrl: string | undefined | null,
  options: { autoplay?: boolean; muted?: boolean; loop?: boolean; controls?: boolean } = {},
): ResolvedVideoSource | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  const { autoplay = true, muted = true, loop = true, controls = false } = options;

  try {
    const parsed = new URL(url, "https://placeholder.local");
    const host = parsed.hostname.toLowerCase();

    // YouTube watch / shorts / share links -> embed URL
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      let videoId = "";
      if (host.includes("youtu.be")) {
        videoId = parsed.pathname.replace(/^\//, "").split("/")[0] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }

      if (videoId) {
        const params = new URLSearchParams({
          autoplay: autoplay ? "1" : "0",
          mute: muted ? "1" : "0",
          loop: loop ? "1" : "0",
          playlist: videoId,
          controls: controls ? "1" : "0",
          rel: "0",
          playsinline: "1",
        });
        return { kind: "embed", src: `https://www.youtube.com/embed/${videoId}?${params.toString()}` };
      }
    }

    // Vimeo links -> player.vimeo.com embed
    if (host.includes("vimeo.com")) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const id = parts[parts.length - 1];
      if (id && /^\d+$/.test(id)) {
        const params = new URLSearchParams({
          autoplay: autoplay ? "1" : "0",
          muted: muted ? "1" : "0",
          loop: loop ? "1" : "0",
          background: controls ? "0" : "1",
        });
        return { kind: "embed", src: `https://player.vimeo.com/video/${id}?${params.toString()}` };
      }
    }

    // Cloudflare Stream / Bunny Stream / explicit embed URLs
    if (
      host.includes("iframe.mediadelivery.net") ||
      host.includes("videodelivery.net") ||
      host.includes("cloudflarestream.com") ||
      parsed.pathname.includes("/embed") ||
      parsed.pathname.includes("/play/")
    ) {
      return { kind: "embed", src: url };
    }
  } catch {
    // Fall through to native video handling for relative URLs
  }

  return { kind: "native", src: url };
}
