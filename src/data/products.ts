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
    tagline: "For moisturised, glowy, soft skin",
    price: 1450,
    size: "15 ml",
    image: ASSETS.glowDrops,
    short:
      "A weightless oil-serum of pure botanicals for moisturised, glowy, soft skin — restores luminosity and lasting hydration.",
    benefits: [
      "Restores natural luminosity",
      "Calms and softens texture",
      "Deeply nourishing, never greasy",
      "Suitable for every skin type",
    ],
    ingredients: [
      "Sweet almond oil",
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
    tagline: "For clear, even tone, tighten skin",
    price: 1250,
    size: "60 g",
    image: ASSETS.glowFacePack,
    short:
      "Stone-ground multani mitti, sandalwood and rose — made for clear, even tone and naturally tightened skin.",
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
      "Slow-infused botanical hair oil of bhringraj, amla and pure sesame oil — nourishes the scalp and strengthens from root to tip.",
    benefits: [
      "Deeply nourishes scalp and follicles",
      "Reduces dryness and breakage",
      "Returns natural lustre without heaviness",
      "100% mineral-oil and silicone free",
    ],
    ingredients: ["Bhringraj", "Amla", "Brahmi", "Pure coconut oil", "Sesame oil"],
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
    purpose: "Deep hydration",
    use: "Traditionally extracted from dried coconut kernels and used in South Asian skin and hair care.",
    benefit: "Helps reduce moisture loss and soften dry skin.",
  },
  {
    name: "Sweet Almond Oil",
    purpose: "Nourishment and softness",
    use: "Traditionally used as a massage oil and in post-bath body care.",
    benefit: "Softens skin and helps maintain moisture.",
  },
  {
    name: "Sesame Oil",
    purpose: "Nourishment and protection",
    use: "A traditional Ayurvedic massage oil, widely used in Abhyanga care.",
    benefit: "Helps soften skin and support its natural moisture barrier.",
  },
  {
    name: "Black Seed Oil",
    purpose: "Skin conditioning",
    use: "Extracted from Nigella sativa seeds and valued in traditional wellness practices.",
    benefit: "Rich in fatty acids and antioxidants that help condition the skin.",
  },
  {
    name: "Multani Mitti (Fuller's Earth)",
    purpose: "Deep cleansing and oil control",
    use: "Traditionally used in Indian skincare as a natural cleansing clay and face pack.",
    benefit: "Absorbs excess oil, helps remove impurities and leaves the skin feeling fresh and clean.",
  },
  {
    name: "Chandan (Sandalwood)",
    purpose: "Cooling and soothing",
    use: "Traditionally ground into a fine paste and applied to the face as part of Ayurvedic beauty traditions.",
    benefit: "Helps soothe the skin and provides a cooling, calming feel.",
  },
  {
    name: "Mulethi (Liquorice Root)",
    purpose: "Natural brightening and skin care",
    use: "Traditionally used in Ayurvedic face packs and herbal skincare preparations.",
    benefit: "Helps improve the appearance of uneven skin tone and dark spots.",
  },
  {
    name: "Neem",
    purpose: "Purifying and protective care",
    use: "Traditionally used in Indian skincare face packs and herbal hair care preparations.",
    benefit: "Contains antioxidant and antimicrobial plant compounds that help support skin and scalp care.",
  },
  {
    name: "Rosemary",
    purpose: "Scalp care and hair nourishment",
    use: "Traditionally used in herbal hair rinses and infused oils for scalp and hair care.",
    benefit: "Rosemary oil has been studied for its potential to support hair growth and improve scalp health.",
  },
  {
    name: "Methi (Fenugreek Seeds)",
    purpose: "Hair conditioning and nourishment",
    use: "Traditionally soaked, ground or infused into oils for herbal hair masks and treatments.",
    benefit: "Helps condition hair, improve softness and reduce the feeling of dryness.",
  },
  {
    name: "Alsi (Flax Seeds)",
    purpose: "Hydration and hair conditioning",
    use: "Traditionally boiled to create a natural gel used in hair styling and conditioning.",
    benefit: "Helps moisturise hair, improve manageability and reduce frizz.",
  },
  {
    name: "Curry Leaves",
    purpose: "Hair nourishment and scalp care",
    use: "Traditionally infused into coconut oil and other herbal oils for hair care.",
    benefit: "Contains antioxidant plant compounds that help condition the hair and scalp.",
  },
  {
    name: "Vegetable Glycerin",
    purpose: "Deep hydration and moisture retention",
    use: "Used in hair care formulations as a natural humectant to attract and retain moisture.",
    benefit: "Helps keep hair hydrated, soft and manageable while reducing dryness.",
  },
  {
    name: "Tea Tree Oil",
    purpose: "Scalp cleansing and balancing",
    use: "Used in diluted form in herbal-inspired scalp and hair care preparations.",
    benefit: "Its antimicrobial properties may help with dandruff associated with scalp yeast and support a cleaner, fresher-feeling scalp.",
  },
  {
    name: "Kalonji (Black Seeds)",
    purpose: "Hair nourishment and scalp conditioning",
    use: "Traditionally used in Indian and Middle Eastern hair care, often infused into oils.",
    benefit: "Contains fatty acids and antioxidant compounds that help condition the scalp and hair.",
  },
];

export const testimonials = [
  {
    quote: "It feels less like skincare and more like a peaceful pause in the day.",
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
