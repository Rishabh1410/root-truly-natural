import { createFileRoute, Link } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { BlogSchema } from "@/components/site/StructuredData";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Journal — Root · Truly Natural" },
      {
        name: "description",
        content: "Notes from the Root studio — ingredients, rituals, skincare, and the season.",
      },
      { property: "og:title", content: "The Root Journal — Truly Natural" },
      {
        property: "og:description",
        content: "Notes from the studio on ingredients, rituals, skincare, and the season.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "The Root Journal — Truly Natural" },
      {
        name: "twitter:description",
        content: "Notes from the studio on ingredients, rituals, skincare, and the season.",
      },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/journal" }],
  }),
  component: Journal,
});

const posts = [
  {
    slug: "the-clay-from-rajasthan",
    title: "The Clay from Rajasthan",
    excerpt: "Where multani mitti comes from, and why it matters.",
    date: "May 2025",
    read: "5 min",
  },
  {
    slug: "what-cold-pressed-means",
    title: "What ‘Cold-Pressed’ Really Means",
    excerpt: "A look at our pressing room — and why heat is the enemy.",
    date: "April 2025",
    read: "4 min",
  },
  {
    slug: "monsoon-skin",
    title: "Monsoon Skin",
    excerpt: "The four ingredients we lean on when the rain arrives.",
    date: "March 2025",
    read: "6 min",
  },
];

function Journal() {
  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <BlogSchema />
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-12 sm:mb-20">
        <Breadcrumbs items={[{ label: "Journal" }]} dark className="mb-6 sm:mb-8" />
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">The Journal</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-9xl text-bone leading-[1.02] sm:leading-[0.98] max-w-5xl">
            Notes from the studio.
          </h1>
        </Reveal>
      </header>
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-12 divide-y divide-hairline border-y border-hairline">
        {posts.map((p, i) => (
          <Reveal key={p.slug} delay={i * 80}>
            <Link to="/journal" className="grid lg:grid-cols-12 gap-4 sm:gap-6 py-8 sm:py-12 group">
              <p className="lg:col-span-2 eyebrow text-bone/55 self-start">{p.date}</p>
              <div className="lg:col-span-8">
                <h2 className="font-display text-2xl sm:text-3xl md:text-5xl text-bone leading-[1.08] sm:leading-[1.05] group-hover:text-emerald transition-colors">
                  {p.title}
                </h2>
                <p className="text-bone/65 mt-4 leading-[1.7]">{p.excerpt}</p>
              </div>
              <p className="lg:col-span-2 eyebrow text-bone/55 self-start lg:text-right">
                {p.read}
              </p>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
