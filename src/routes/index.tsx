import { createFileRoute } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { OrganizationSchema, WebSiteSchema } from "@/components/site/StructuredData";
import { useSectionVisibility } from "@/hooks/useSectionVisibility";
import {
  Hero,
  Marquee,
  Story,
  Featured,
  IngredientPhilosophy,
  WhyRoot,
  HowToUse,
  Film,
  FeaturedVideosList,
  Testimonials,
  Sustainability,
  Instagram,
  Newsletter,
} from "@/components/home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Root — Truly Natural · Pure. Gentle. Honest. Handcrafted Skincare" },
      {
        name: "description",
        content:
          "Pure, gentle, honest natural skincare and hair care made in small batches in India. Shop Glow Drops, Herbal Shampoo, Herbal Hair Oil, and Glow Face Pack.",
      },
      { property: "og:title", content: "Root — Truly Natural · Handcrafted Skincare" },
      {
        property: "og:description",
        content: "Pure. Gentle. Honest. Organic botanical skincare made in small batches in India.",
      },
      { property: "og:url", content: "https://trulyroot.com/" },
      { property: "og:image", content: ASSETS.collection },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Root — Truly Natural · Handcrafted Skincare" },
      {
        name: "twitter:description",
        content: "Pure. Gentle. Honest. Handcrafted natural skincare made in small batches.",
      },
      { name: "twitter:image", content: ASSETS.collection },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/" }],
  }),
  component: Home,
});

function Home() {
  const visibility = useSectionVisibility();

  return (
    <>
      <OrganizationSchema />
      <WebSiteSchema />
      {visibility.hero && <Hero />}
      {visibility.marquee && <Marquee />}
      {visibility.story && <Story />}
      {visibility.featured && <Featured />}
      {visibility.ingredients && <IngredientPhilosophy />}
      {visibility.whyRoot && <WhyRoot />}
      {visibility.howToUse && <HowToUse />}
      {visibility.film && <Film />}
      {visibility.videos && <FeaturedVideosList />}
      {visibility.testimonials && <Testimonials />}
      {visibility.sustainability && <Sustainability />}
      {visibility.instagram && <Instagram />}
      {visibility.newsletter && <Newsletter />}
    </>
  );
}
