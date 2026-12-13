import type { Product } from "@/types";

export type { Product };

export const ASSETS = {
  logo: "/assets/root-logo.png",
  logoDark: "/assets/root-logo-dark.png",
  glowDrops: "/assets/glow-drops.jpg",
  glowFacePack: "/assets/glow-face-pack.jpg",
  herbalShampoo: "/assets/herbal-shampoo.jpg",
  herbalHairOil: "/assets/herbal-hair-oil.jpg",
  collection: "/assets/root-collection.jpg",
};

/** Maps legacy proxy or deprecated asset URLs to current static assets in /public/assets. */
export function normalizeAssetUrl(url?: string): string {
  if (!url) return "";
  if (url === "/assets/root-logo.jpg") return ASSETS.logo;
  if (url.includes("/__l5e/assets-v1/")) {
    if (url.includes("root-logo")) return ASSETS.logo;
    if (url.includes("glow-drops")) return ASSETS.glowDrops;
    if (url.includes("glow-face-pack")) return ASSETS.glowFacePack;
    if (url.includes("herbal-shampoo")) return ASSETS.herbalShampoo;
    if (url.includes("herbal-hair-oil")) return ASSETS.herbalHairOil;
    if (url.includes("root-collection")) return ASSETS.collection;
  }
  return url;
}

export const products: Product[] = [
  {
    slug: "glow-drops",
    name: "Glow Drops",
    tagline: "Cold-pressed facial elixir",
    price: 1450,
    size: "15 ml",
    image: ASSETS.glowDrops,
    short:
      "A weightless oil-serum of cold-pressed botanicals — restores luminosity and quiet hydration.",
    benefits: [
      "Restores natural luminosity",
      "Calms and softens texture",
      "Deeply nourishing, never greasy",
      "Suitable for every skin type",
    ],
    ingredients: [
      "Cold-pressed almond oil",
      "Black seed oil",
      "Rose otto",
      "Sesame oil",
      "Calendula infusion",
    ],
    directions: [
      "Warm 3–4 drops between palms.",
      "Press gently into clean skin.",
      "Use morning and night.",
    ],
    howToUse: [
      "Cleanse with lukewarm water.",
      "Press drops into damp skin.",
      "Follow with sunscreen during the day.",
    ],
    shelfLife: "6 months from opening. Store away from direct sunlight.",
    category: "face",
  },
  {
    slug: "glow-face-pack",
    name: "Glow Face Pack",
    tagline: "Stone-ground clay ritual",
    price: 1250,
    size: "60 g",
    image: ASSETS.glowFacePack,
    short:
      "Stone-ground multani mitti, sandalwood and rose — a slow, weekly ritual that returns clarity to skin.",
    benefits: [
      "Lifts dullness, restores even tone",
      "Detoxifies without stripping",
      "Soft, comforting finish",
      "Made in small batches",
    ],
    ingredients: ["Multani mitti", "Sandalwood", "Rose", "Neem", "Turmeric"],
    directions: [
      "Mix one teaspoon with rose water.",
      "Apply an even layer to clean skin.",
      "Rinse after 10 minutes.",
    ],
    howToUse: ["Use once or twice a week.", "Avoid the eye area.", "Follow with Glow Drops."],
    shelfLife: "9 months. Keep dry and sealed.",
    category: "face",
  },
  {
    slug: "herbal-shampoo",
    name: "Herbal Shampoo",
    tagline: "For healthy, shiny, strong hair",
    price: 950,
    size: "200 ml",
    image: ASSETS.herbalShampoo,
    short:
      "A gentle herbal wash — no sulphates, no silicones. Strengthens the root, returns shine to length.",
    benefits: [
      "Strengthens from the root",
      "Restores natural shine",
      "Calms scalp",
      "Free of sulphates and silicones",
    ],
    ingredients: ["Hibiscus", "Amla", "Bhringraj", "Neem", "Coconut"],
    directions: ["Apply to wet hair.", "Massage into the scalp.", "Rinse thoroughly."],
    howToUse: [
      "Use 2–3 times a week.",
      "Pair with a natural conditioner.",
      "Air-dry where possible.",
    ],
    shelfLife: "12 months unopened. 6 months from opening.",
    category: "hair",
  },
  {
    slug: "herbal-hair-oil",
    name: "Herbal Hair Oil",
    tagline: "For healthy, shiny, strong hair",
    price: 1150,
    size: "100 ml",
    image: ASSETS.herbalHairOil,
    short:
      "Slow-infused botanical hair oil of bhringraj, amla and cold-pressed sesame — nourishes the scalp and strengthens from root to tip.",
    benefits: [
      "Deeply nourishes scalp and follicles",
      "Reduces dryness and breakage",
      "Returns natural lustre without heaviness",
      "100% mineral-oil and silicone free",
    ],
    ingredients: ["Bhringraj", "Amla", "Brahmi", "Cold-pressed coconut oil", "Sesame oil"],
    directions: [
      "Warm a few drops between palms.",
      "Massage gently into scalp for 5 minutes.",
      "Leave overnight or rinse after 1 hour.",
    ],
    howToUse: [
      "Oil twice a week before washing.",
      "Follow with Root Herbal Shampoo.",
      "Store tightly capped away from heat.",
    ],
    shelfLife: "12 months unopened. 6 months from opening.",
    category: "hair",
    stock: 25,
    isFeatured: true,
  },
];

export const ingredients = [
  {
    name: "Coconut Oil",
    purpose: "Deep nourishment",
    use: "Pressed from sun-dried kernels for centuries across the Indian coastline.",
    benefit: "Locks in moisture, calms dry skin.",
  },
  {
    name: "Almond Oil",
    purpose: "Vitamin-rich softness",
    use: "A traditional carrier oil for facial massage and post-bath rituals.",
    benefit: "Smooths and gently brightens.",
  },
  {
    name: "Sesame Oil",
    purpose: "Warmth and protection",
    use: "Ayurveda's oldest skin oil, prized in Abhyanga rituals.",
    benefit: "Strengthens the skin barrier.",
  },
  {
    name: "Black Seed Oil",
    purpose: "Quiet restoration",
    use: "Cold-pressed from Nigella sativa, used since antiquity.",
    benefit: "Soothes, balances, restores.",
  },
  {
    name: "Calendula",
    purpose: "Gentle calm",
    use: "Sun-dried petals infused slowly into oil.",
    benefit: "Reduces redness, comforts sensitive skin.",
  },
  {
    name: "Neem",
    purpose: "Clarity",
    use: "The village pharmacy of India — leaf, bark and seed.",
    benefit: "Purifies without stripping.",
  },
  {
    name: "Rose",
    purpose: "Hydration and grace",
    use: "Steam-distilled from Damask petals at dawn.",
    benefit: "Tones, hydrates, lifts the mood.",
  },
  {
    name: "Multani Mitti",
    purpose: "Slow detox",
    use: "Mineral-rich clay from the foothills of the Aravallis.",
    benefit: "Draws out impurities, returns clarity.",
  },
  {
    name: "Sandalwood",
    purpose: "Cooling balance",
    use: "Stone-ground heartwood, used in temples and home rituals.",
    benefit: "Calms heat, evens tone.",
  },
];

export const testimonials = [
  {
    quote: "It feels less like skincare and more like a quiet pause in the day.",
    name: "Ananya R.",
    city: "Mumbai",
  },
  {
    quote: "The Glow Drops have replaced three bottles on my shelf.",
    name: "Meera S.",
    city: "Bengaluru",
  },
  { quote: "Honest products. You can smell the difference.", name: "Kabir J.", city: "Delhi" },
  { quote: "Skin feels calm again. That is everything.", name: "Tara N.", city: "Pune" },
];
