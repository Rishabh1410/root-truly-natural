import { createFileRoute } from "@tanstack/react-router";
import { products as staticProducts } from "@/data/products";
import { productRepository } from "@/repositories/productRepository";
import { getSiteUrl } from "@/lib/siteConfig";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const STATIC_ROUTES: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/shop", changefreq: "daily", priority: "0.9" },
  { path: "/collections", changefreq: "weekly", priority: "0.85" },
  { path: "/collections/glow-ritual", changefreq: "weekly", priority: "0.8" },
  { path: "/collections/everyday-care", changefreq: "weekly", priority: "0.8" },
  { path: "/collections/monsoon-edit", changefreq: "weekly", priority: "0.8" },
  { path: "/ingredients", changefreq: "monthly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/journal", changefreq: "weekly", priority: "0.8" },
  { path: "/faq", changefreq: "monthly", priority: "0.75" },
  { path: "/contact", changefreq: "monthly", priority: "0.75" },
  { path: "/policies", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/privacy", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/terms", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/refund", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/return", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/product-care", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/shelf-life", changefreq: "yearly", priority: "0.5" },
  { path: "/policies/disclaimer", changefreq: "yearly", priority: "0.5" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const reqOrigin = new URL(request.url).origin;
        const baseUrl = (getSiteUrl() || reqOrigin || "https://trulyroot.com").replace(/\/+$/, "");
        const today = new Date().toISOString().split("T")[0];

        let catalog = staticProducts;
        try {
          const live = await productRepository.getAllProducts();
          if (Array.isArray(live) && live.length > 0) {
            catalog = live;
          }
        } catch {
          catalog = staticProducts;
        }

        const seenSlugs = new Set<string>();
        const productEntries = catalog
          .filter((p) => {
            const slug = String(p?.slug || "").trim();
            if (!slug || seenSlugs.has(slug)) return false;
            seenSlugs.add(slug);
            return true;
          })
          .map((p) => ({
            path: `/product/${encodeURIComponent(p.slug)}`,
            changefreq: "weekly",
            priority: "0.9",
          }));

        const allEntries = [...STATIC_ROUTES, ...productEntries];
        const xmlBody = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...allEntries.map(
            (entry) =>
              `  <url>\n    <loc>${escapeXml(`${baseUrl}${entry.path}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
          ),
          "</urlset>",
        ].join("\n");

        return new Response(xmlBody, {
          status: 200,
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
