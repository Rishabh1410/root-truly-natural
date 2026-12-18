import { createFileRoute } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { OrganizationSchema, ProductListSchema, WebSiteSchema } from "@/components/site/StructuredData";
import { buildRouteSeo } from "@/lib/seo";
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
  head: () =>
    buildRouteSeo({
      title: "Root — Truly Natural | Herbal Skincare & Ayurvedic Hair Care India",
      description:
        "Self-care that actually cares about you. 100% pure, plant-based herbal skincare and Ayurvedic hair care handmade in small batches in India — Glow Drops, Glow Face Pack, Herbal Hair Oil & Herbal Shampoo.",
      path: "/",
      keywords:
        "herbal skincare, herbal skincare India, ayurvedic skincare, natural skincare India, plant-based skincare, small batch herbal skincare, herbal hair oil, herbal shampoo, glow drops, glow face pack, Root Truly Natural",
      image: ASSETS.collection,
    }),
  component: Home,
});

function Home() {
  const visibility = useSectionVisibility();

  return (
    <>
      <OrganizationSchema />
      <WebSiteSchema />
      <ProductListSchema />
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
