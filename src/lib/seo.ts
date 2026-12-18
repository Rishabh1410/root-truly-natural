import { ASSETS } from "@/data/products";
import { getSiteUrl } from "@/lib/siteConfig";

const DEFAULT_CANONICAL_ORIGIN = "https://trulyroot.com";

/**
 * Deterministic site origin for canonical URLs, Open Graph tags, and Schema.org JSON-LD.
 */
export function getCanonicalBaseUrl(): string {
  return (getSiteUrl() || DEFAULT_CANONICAL_ORIGIN).replace(/\/+$/, "");
}

/**
 * Converts a relative asset or route path into a full https:// URL for social and search crawlers.
 */
export function toAbsoluteSiteUrl(pathOrUrl?: string): string {
  const base = getCanonicalBaseUrl();
  if (!pathOrUrl) return `${base}${ASSETS.collection}`;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${normalized}`;
}

export interface RouteSeoOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  image?: string;
  type?: "website" | "article" | "product";
  twitterTitle?: string;
  twitterDescription?: string;
}

/**
 * Builds consistent route <head> meta & canonical links for Google Search and social previews.
 */
export function buildRouteSeo({
  title,
  description,
  path,
  keywords,
  image = ASSETS.collection,
  type = "website",
  twitterTitle,
  twitterDescription,
}: RouteSeoOptions) {
  const normalizedPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${getCanonicalBaseUrl()}${normalizedPath}`;
  const absoluteImage = toAbsoluteSiteUrl(image);

  const meta = [
    { title },
    { name: "description", content: description },
    ...(keywords ? [{ name: "keywords", content: keywords }] : []),
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: canonicalUrl },
    { property: "og:image", content: absoluteImage },
    { property: "og:type", content: type },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: twitterTitle || title },
    { name: "twitter:description", content: twitterDescription || description },
    { name: "twitter:image", content: absoluteImage },
  ];

  return {
    meta,
    links: [{ rel: "canonical", href: canonicalUrl }],
  };
}
