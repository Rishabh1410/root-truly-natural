import {
  Coupon,
  Testimonial,
  InstagramTile,
  FeaturedReel,
  ContactMessage,
  NewsletterSubscriber,
  UserProfile,
  HomepageMedia,
  FeaturedVideo,
  InstagramConfig,
  HomepageSectionVisibility,
  ContactSettings,
  SaleConfig,
  ShippingConfig,
  AdminPermissionEntry,
  HomepageCopy,
} from "@/types";
import { ASSETS, normalizeAssetUrl, testimonials as defaultTestimonials } from "@/data/products";
import { ADMIN_EMAIL, COMPANY_DETAILS } from "@/lib/constants";
import { supabase, isConfigured } from "@/lib/supabase";
import { validateCouponEligibility } from "@/lib/coupons";
import { showToast } from "@/lib/toast";

// Helper keys for local storage
const KEYS = {
  COUPONS: "root-admin-coupons",
  TESTIMONIALS: "root-admin-testimonials",
  INSTAGRAM: "root-admin-instagram",
  REEL: "root-admin-reel",
  CONTACTS: "root-admin-contacts",
  SUBSCRIBERS: "root-admin-subscribers",
  USERS: "root-admin-users",
  HOMEPAGE_MEDIA: "root-admin-homepage-media",
  VIDEOS: "root-admin-videos",
  INSTAGRAM_CONFIG: "root-admin-instagram-config",
  SECTION_VISIBILITY: "root-admin-section-visibility",
  CONTACT_SETTINGS: "root-admin-contact-settings",
  SALE_CONFIG: "root-admin-sale-config",
  SHIPPING_CONFIG: "root-admin-shipping-config",
  ADMIN_PERMISSIONS: "root-admin-permissions",
  HOMEPAGE_COPY: "root-admin-homepage-copy",
};

// Initial Seed Data
const DEFAULT_COUPONS: Coupon[] = [
  { code: "ROOT20", type: "percentage", target: "order", value: 20, isActive: true, usageCount: 42, maxUses: 100 },
  { code: "ROOT10", type: "percentage", target: "order", value: 10, isActive: true, usageCount: 12, maxUses: 250 },
  {
    code: "SINCERE500",
    type: "flat",
    target: "order",
    value: 500,
    isActive: true,
    usageCount: 18,
    minOrderAmount: 2000,
  },
  {
    code: "FREEDEL",
    type: "percentage",
    target: "shipping",
    value: 100,
    isActive: true,
    usageCount: 0,
    maxUses: 500,
    minOrderAmount: 599,
    minQuantity: 2,
    conditionLogic: "any",
    applyToExpress: false,
  },
  { code: "GLOW10", type: "percentage", target: "order", value: 10, isActive: false, usageCount: 154 },
];

const DEFAULT_TESTIMONIALS: Testimonial[] = defaultTestimonials.map((t, idx) => ({
  id: `t-${idx}`,
  quote: t.quote,
  name: t.name,
  city: t.city,
  isPublished: true,
  rating: 5,
  createdAt: new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString(),
}));

const DEFAULT_INSTAGRAM: InstagramTile[] = [
  {
    id: "insta-1",
    imageUrl: ASSETS.glowFacePack,
    likesCount: 485,
    caption: "Glow Face Pack: stone-ground multani mitti and sandalwood. Fresh batch completed.",
    linkUrl: "https://instagram.com",
  },
  {
    id: "insta-2",
    imageUrl: ASSETS.glowDrops,
    likesCount: 624,
    caption: "Saffron Glow Drops. Lightweight hydration for Indian summers.",
    linkUrl: "https://instagram.com",
  },
  {
    id: "insta-3",
    imageUrl: ASSETS.collection,
    likesCount: 312,
    caption: "Slow beauty is about patience. Crafted in small batches, from roots we know.",
    linkUrl: "https://instagram.com",
  },
  {
    id: "insta-4",
    imageUrl: ASSETS.herbalShampoo,
    likesCount: 518,
    caption: "Infusing hibiscus, amla and bhringraj. Our signature hair cleansing formula.",
    linkUrl: "https://instagram.com",
  },
  {
    id: "insta-5",
    imageUrl: ASSETS.collection,
    likesCount: 410,
    caption: "Sustainable glass amber jars — designed to preserve the pure botanical formulation.",
    linkUrl: "https://instagram.com",
  },
  {
    id: "insta-6",
    imageUrl: ASSETS.glowFacePack,
    likesCount: 395,
    caption: "A gentle moment of purification. Elevate your weekly face care routine.",
    linkUrl: "https://instagram.com",
  },
];

export const DEFAULT_REEL: FeaturedReel = {
  videoUrl: "",
  posterUrl: ASSETS.collection,
  title: "Glow Drops Feature Film",
  duration: "03:12",
};

const DEFAULT_CONTACTS: ContactMessage[] = [];

const DEFAULT_SUBSCRIBERS: NewsletterSubscriber[] = [];

const DEFAULT_USERS: UserProfile[] = [
  {
    id: "usr-admin",
    email: ADMIN_EMAIL,
    fullName: "Root Administrator",
    createdAt: new Date("2026-01-01").toISOString(),
    role: "admin",
  },
  {
    id: "usr-1",
    email: "aarav.sharma@gmail.com",
    fullName: "Aarav Sharma",
    createdAt: new Date("2026-03-12").toISOString(),
    role: "customer",
  },
  {
    id: "usr-2",
    email: "kiara.sen@yahoo.co.in",
    fullName: "Kiara Sen",
    createdAt: new Date("2026-04-18").toISOString(),
    role: "customer",
  },
  {
    id: "usr-3",
    email: "dev.patel@gmail.com",
    fullName: "Dev Patel",
    createdAt: new Date("2026-05-22").toISOString(),
    role: "customer",
  },
  {
    id: "usr-4",
    email: "ananya.pillai@outlook.com",
    fullName: "Ananya Pillai",
    createdAt: new Date("2026-06-01").toISOString(),
    role: "customer",
  },
];

export const DEFAULT_HOMEPAGE_MEDIA: HomepageMedia = {
  logoUrl: ASSETS.logo,
  heroType: "image",
  heroUrl: ASSETS.collection,
  heroPosterUrl: ASSETS.collection,
  heroSecondaryUrl: "",
  heroTitle: "The Glow Edit",
  storyImageUrl: ASSETS.glowDrops,
  sustainabilityImageUrl: ASSETS.glowFacePack,
};

const DEFAULT_VIDEOS: FeaturedVideo[] = [
  {
    id: "vid-1",
    videoUrl: "",
    posterUrl: ASSETS.glowDrops,
    title: "Infusing Saffron Seeds",
    description: "Our traditional process of infusing pure saffron crocus essences.",
    duration: "00:45",
    isPublished: true,
  },
  {
    id: "vid-2",
    videoUrl: "",
    posterUrl: ASSETS.glowFacePack,
    title: "Stone-grinding Multani Mitti",
    description: "How our pure volcanic clay is prepared slowly over marble plates.",
    duration: "01:15",
    isPublished: true,
  },
  {
    id: "vid-3",
    videoUrl: "",
    posterUrl: ASSETS.collection,
    title: "Amber Glass Sterilization",
    description: "Each bottle is cleaned and heat-sterilized to preserve raw bio-actives.",
    duration: "00:58",
    isPublished: true,
  },
];

const DEFAULT_INSTAGRAM_CONFIG: InstagramConfig = {
  useApi: false,
  accessToken: "",
  userId: "",
  username: "trulyroot",
  autoRefresh: false,
  lastSynced: "",
};

export const DEFAULT_SECTION_VISIBILITY: HomepageSectionVisibility = {
  hero: true,
  marquee: true,
  story: true,
  featured: true,
  ingredients: true,
  whyRoot: true,
  howToUse: true,
  film: true,
  videos: true,
  testimonials: true,
  sustainability: true,
  instagram: true,
  newsletter: true,
};

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  brandName: COMPANY_DETAILS.brandName,
  tagline: COMPANY_DETAILS.tagline,
  gstin: COMPANY_DETAILS.gstin,
  defaultCarrier: COMPANY_DETAILS.defaultCarrier,
  email: COMPANY_DETAILS.supportEmail,
  instagramUrl: COMPANY_DETAILS.instagramUrl,
  phone: COMPANY_DETAILS.supportPhone,
  address: COMPANY_DETAILS.origin,
  whatsappNumber: "",
  whatsappOrdersEnabled: false,
  whatsappCallmebotKey: "",
  whatsappWebhookUrl: "",
  emailNotificationsEnabled: true,
  notificationEmail: COMPANY_DETAILS.supportEmail,
  resendApiKey: "",
  brevoApiKey: "",
  emailWebhookUrl: "",
  emailSenderAddress: "",
};

export const DEFAULT_SALE_CONFIG: SaleConfig = {
  enabled: false,
  bannerText: "SEASONAL BOTANICAL EDIT · USE CODE ROOT20 FOR 20% OFF",
  ctaText: "Shop Sale",
  ctaLink: "/shop",
};

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  deliveryFee: 0,
  freeThreshold: 0,
  expressEnabled: false,
  expressFee: 0,
};

export const DEFAULT_ADMIN_PERMISSIONS: AdminPermissionEntry[] = [
  {
    email: ADMIN_EMAIL,
    role: "admin",
    addedBy: "system",
    createdAt: new Date("2026-01-01").toISOString(),
    isOwner: true,
  },
];

export const DEFAULT_HOMEPAGE_COPY: HomepageCopy = {
  heroEyebrow: "Est. India · Truly Natural",
  heroTitleLine1: "100% Pure.",
  heroTitleLine2: "Gentle.",
  heroTitleAccent: "Honest.",
  heroSubtitle:
    "Self-care that actually cares about you. Inspired by Ayurveda, 100% pure ingredients, plant-based, gentle, and made by hand in small batches.",
  heroPrimaryCta: "Shop the Collection",
  heroSecondaryCta: "Discover our story →",
  marqueeItems: [
    "Cruelty Free",
    "100% Pure Ingredients",
    "Plant-Based",
    "All Skin Types",
    "Handmade",
    "No Harsh Chemicals",
  ],
  storyEyebrow: "The Brand",
  storyTitlePrefix: "Skincare should return to its",
  storyTitleAccent: "roots.",
  storyParagraph1:
    "We grew up among recipes that had no labels — oils warmed in the sun, clay sifted by hand, petals dried for the next monsoon. Root is built on those traditions, kept simple and made with care.",
  storyParagraph2:
    "Nothing is added that does not belong. Nothing is hidden behind a name you cannot pronounce.",
  storyCta: "Read the full story →",
  featuredEyebrow: "The Collection",
  featuredTitle: "Made just for you.",
  featuredCta: "View all →",
  ingredientsEyebrow: "Ingredient Philosophy",
  ingredientsTitleLine1: "Gentle on skin.",
  ingredientsTitleAccent: "Effective on cause.",
  ingredientsSubtitle:
    "Every ingredient is chosen based on its benefits, and our grandmothers have been using them for over 1000 years in our tradition.",
  whyRootEyebrow: "Why Root",
  whyRootTitle: "Our promises.",
  whyRootPillars: [
    { number: "01", title: "Cruelty Free", description: "Never tested on animals. Gentle on every life." },
    { number: "02", title: "100% Pure Ingredients", description: "No synthetics, no fillers — only what the earth offers." },
    { number: "03", title: "Plant-Based", description: "Rooted in botanicals and traditional Ayurvedic wisdom." },
    { number: "04", title: "All Skin Types", description: "Gentle formulations that respect every skin and scalp." },
    { number: "05", title: "Handmade", description: "Stirred, poured and labelled by hand in small batches." },
    { number: "06", title: "No Harsh Chemicals", description: "No parabens, sulphates, silicones or hidden fragrance." },
  ],
  howToUseEyebrow: "How To Use",
  howToUseTitle: "A slow, simple routine.",
  howToUseSteps: [
    { numeral: "I", title: "Cleanse", description: "Wash with lukewarm water. Pat — never rub." },
    { numeral: "II", title: "Prepare", description: "Mix the Glow Face Pack with rose water once a week." },
    { numeral: "III", title: "Treat", description: "Press three to four Glow Drops into damp skin." },
    { numeral: "IV", title: "Nourish & Wash", description: "Massage Herbal Hair Oil and wash with Herbal Shampoo two to three times a week." },
  ],
  filmEyebrow: "Film",
  filmTitle: "Made slowly, with care.",
  filmSubtitle:
    "Texture, application, ingredient, light. A closer look at how our products are made.",
  filmCta: "Watch more on Instagram →",
  testimonialsEyebrow: "Real Words",
  sustainabilityEyebrow: "Sustainability",
  sustainabilityTitle: "Made with intention.",
  sustainabilityItems: [
    { title: "Reusable packaging", description: "Glass and amber bottles meant to be refilled." },
    { title: "Handmade", description: "Mixed, poured and labelled by hand." },
    { title: "Small batch", description: "Made fresh, every few weeks." },
    { title: "Nature first", description: "Botanicals sourced from farms we know." },
  ],
  instagramTitle: "From our craft.",
  instagramCta: "Follow on Instagram →",
  newsletterEyebrow: "Queries",
  newsletterTitleLine1: "Talk to us.",
  newsletterTitleAccent: "Send your queries here.",
  newsletterPlaceholder: "Visit our contact page",
  newsletterButton: "Contact us →",
};

function scrubForbiddenTerms(text?: string): string {
  return (text || "")
    .replace(/\bcold[- ]pressed\b/gi, "pure")
    .replace(/\bcold[- ]pressing\b/gi, "infusing")
    .replace(/\bkept quietly\b/gi, "")
    .replace(/\brituals\b/gi, "routines")
    .replace(/\britual\b/gi, "routine");
}

const LEGACY_COPY_UPGRADES: Array<{
  key: keyof HomepageCopy;
  legacyMatches: string[];
}> = [
  { key: "heroTitleLine1", legacyMatches: ["Pure."] },
  { key: "heroSubtitle", legacyMatches: ["Cold-pressed", "cold-pressed"] },
  { key: "storyParagraph1", legacyMatches: ["rituals"] },
  { key: "featuredTitle", legacyMatches: ["Four quiet rituals."] },
  { key: "ingredientsTitleLine1", legacyMatches: ["Names you know."] },
  { key: "ingredientsTitleAccent", legacyMatches: ["Recipes you remember."] },
  { key: "ingredientsSubtitle", legacyMatches: ["tradition first, evidence second"] },
  { key: "whyRootTitle", legacyMatches: ["Six promises, kept quietly."] },
  { key: "howToUseTitle", legacyMatches: ["A slow, simple ritual."] },
  { key: "filmTitle", legacyMatches: ["The ritual, slowly."] },
  { key: "filmSubtitle", legacyMatches: ["same studio our products are"] },
  { key: "testimonialsEyebrow", legacyMatches: ["Said quietly"] },
  { key: "instagramTitle", legacyMatches: ["From the studio."] },
  { key: "newsletterEyebrow", legacyMatches: ["Slow Letter"] },
  { key: "newsletterTitleLine1", legacyMatches: ["Occasional notes."] },
  { key: "newsletterTitleAccent", legacyMatches: ["Never noise."] },
  { key: "newsletterPlaceholder", legacyMatches: ["Your email address"] },
  { key: "newsletterButton", legacyMatches: ["Subscribe"] },
];

function upgradeLegacyHomepageCopy(raw: HomepageCopy): HomepageCopy {
  const next: HomepageCopy = { ...raw };
  for (const { key, legacyMatches } of LEGACY_COPY_UPGRADES) {
    const val = next[key];
    if (typeof val === "string" && legacyMatches.some((m) => val.includes(m))) {
      (next as unknown as Record<string, unknown>)[key] = DEFAULT_HOMEPAGE_COPY[key];
    } else if (typeof val === "string") {
      (next as unknown as Record<string, unknown>)[key] = scrubForbiddenTerms(val);
    }
  }
  if (
    next.marqueeItems.some(
      (item) => item === "Cold Pressed" || item === "Chemical Free" || item === "Made in India",
    )
  ) {
    next.marqueeItems = DEFAULT_HOMEPAGE_COPY.marqueeItems;
  } else {
    next.marqueeItems = next.marqueeItems.map(scrubForbiddenTerms);
  }
  if (
    next.whyRootPillars.some(
      (p) => p.title === "100% Natural" || p.title === "Every Skin Type",
    )
  ) {
    next.whyRootPillars = DEFAULT_HOMEPAGE_COPY.whyRootPillars;
  } else {
    next.whyRootPillars = next.whyRootPillars.map((p) => ({
      ...p,
      title: scrubForbiddenTerms(p.title),
      description: scrubForbiddenTerms(p.description),
    }));
  }
  if (next.howToUseSteps.length === 4 && next.howToUseSteps[3]?.title === "Wash") {
    next.howToUseSteps = DEFAULT_HOMEPAGE_COPY.howToUseSteps;
  } else {
    next.howToUseSteps = next.howToUseSteps.map((s) => ({
      ...s,
      title: scrubForbiddenTerms(s.title),
      description: scrubForbiddenTerms(s.description),
    }));
  }
  return next;
}

function stripContactSecrets(settings: ContactSettings): ContactSettings {
  const {
    whatsappCallmebotKey: _key,
    whatsappWebhookUrl: _hook,
    resendApiKey: _resend,
    brevoApiKey: _brevo,
    emailWebhookUrl: _emailHook,
    ...publicFields
  } = settings;
  return publicFields;
}

function stripInstagramSecrets(config: InstagramConfig): InstagramConfig {
  const { accessToken: _token, ...publicFields } = config;
  return publicFields;
}

function syncPrivateSettingsKey(key: string, content: Record<string, unknown>) {
  if (!isConfigured) return;
  Promise.resolve(
    supabase.from("private_settings").upsert({ key, content }, { onConflict: "key" }),
  )
    .then(({ error }) => {
      if (error) {
        console.warn(`[Admin Service] Supabase private settings warning for ${key}:`, error.message);
      }
    })
    .catch((err) => console.warn(`[Admin Service] Private settings sync warning for ${key}:`, err));
}

function emitCmsEvent(eventName: string, detail?: unknown) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
  window.dispatchEvent(new CustomEvent("root-cms-change", { detail: { eventName, detail } }));
}

async function syncHomepageContentKey(key: string, content: unknown): Promise<void> {
  if (!isConfigured) return;
  try {
    let { error } = await supabase
      .from("homepage_content")
      .upsert({ key, content }, { onConflict: "key" });

    // If session token went stale while tab was backgrounded, refresh once and retry
    if (
      error &&
      /jwt|token|expired|unauthorized|permission|row-level security/i.test(error.message || "")
    ) {
      const authApi = supabase.auth as { refreshSession?: () => Promise<unknown> };
      await authApi.refreshSession?.().catch(() => null);
      const retry = await supabase
        .from("homepage_content")
        .upsert({ key, content }, { onConflict: "key" });
      error = retry.error;
    }

    if (error) {
      console.warn(`[Admin Service] Supabase sync error for ${key}:`, error.message);
      showToast.error(
        "Database Save Failed",
        `Changes for "${key}" could not save to Supabase (${error.message}). Please ensure you are signed in as admin.`,
      );
    }
  } catch (err) {
    console.warn(`[Admin Service] Supabase sync warning for ${key}:`, err);
    showToast.error(
      "Cloud Sync Error",
      `Could not sync "${key}" to Supabase. Check your internet connection or admin session.`,
    );
  }
}

// Service Methods
export const adminService = {
  // --- HELPERS ---
  get<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : fallback;
    } catch {
      return fallback;
    }
  },

  set<T>(key: string, value: T): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Failed to write admin data", e);
    }
  },

  // --- COUPONS ---
  getCoupons(): Coupon[] {
    return this.get<Coupon[]>(KEYS.COUPONS, DEFAULT_COUPONS);
  },

  saveCoupon(coupon: Coupon): Coupon {
    if (!coupon || !coupon.code) return coupon;
    const upperCode = coupon.code.trim().toUpperCase();
    const cleanCoupon: Coupon = { ...coupon, code: upperCode };
    const list = this.getCoupons();
    const idx = list.findIndex((c) => (c.code || "").toUpperCase() === upperCode);
    if (idx > -1) {
      list[idx] = cleanCoupon;
    } else {
      list.push(cleanCoupon);
    }
    this.set(KEYS.COUPONS, list);
    if (isConfigured) {
      const now = new Date();
      const end = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      const dbPayload = {
        code: upperCode,
        discount_type: cleanCoupon.type === "percentage" ? "percentage" : "fixed_amount",
        discount_value: cleanCoupon.value,
        discount_target: cleanCoupon.target === "shipping" ? "shipping" : "order",
        min_order_amount: cleanCoupon.minOrderAmount ?? 0,
        min_quantity: cleanCoupon.minQuantity ?? 0,
        condition_logic: cleanCoupon.conditionLogic === "any" ? "any" : "all",
        apply_to_express: Boolean(cleanCoupon.applyToExpress),
        max_uses: cleanCoupon.maxUses ?? null,
        uses_count: cleanCoupon.usageCount ?? 0,
        is_active: cleanCoupon.isActive,
        start_date: now.toISOString(),
        end_date: cleanCoupon.expiresAt || end.toISOString(),
      };
      Promise.resolve(
        supabase
          .from("coupons")
          .select("id")
          .eq("code", upperCode)
          .is("deleted_at", null)
          .maybeSingle(),
      )
        .then(async ({ data: existing }) => {
          const {
            discount_target: _dt,
            min_quantity: _mq,
            condition_logic: _cl,
            apply_to_express: _ae,
            ...legacyPayload
          } = dbPayload;
          if (existing && (existing as { id?: string }).id) {
            const { error } = await supabase
              .from("coupons")
              .update(dbPayload)
              .eq("id", (existing as { id: string }).id);
            if (error && /column|schema cache/i.test(error.message || "")) {
              await supabase
                .from("coupons")
                .update(legacyPayload)
                .eq("id", (existing as { id: string }).id);
            }
          } else {
            const { error } = await supabase.from("coupons").insert(dbPayload);
            if (error && /column|schema cache/i.test(error.message || "")) {
              await supabase.from("coupons").insert(legacyPayload);
            }
          }
        })
        .catch((err) => console.warn("[Admin Service] Coupon Supabase sync warning:", err));
    }
    return cleanCoupon;
  },

  deleteCoupon(code: string): void {
    const list = this.getCoupons().filter((c) => c.code.toUpperCase() !== code.toUpperCase());
    this.set(KEYS.COUPONS, list);
    if (isConfigured) {
      Promise.resolve(
        supabase
          .from("coupons")
          .update({ deleted_at: new Date().toISOString(), is_active: false })
          .eq("code", code.toUpperCase()),
      ).catch((err) => console.warn("[Admin Service] Coupon delete sync warning:", err));
    }
  },

  validateCoupon(
    code: string,
    orderAmount: number,
    totalQuantity: number = 1,
  ): { valid: boolean; coupon?: Coupon; error?: string } {
    return validateCouponEligibility(this.getCoupons(), code, orderAmount, totalQuantity);
  },

  incrementCouponUsage(code: string): void {
    const list = this.getCoupons();
    const idx = list.findIndex((c) => c.code.toUpperCase() === code.toUpperCase());
    if (idx > -1) {
      list[idx].usageCount += 1;
      this.set(KEYS.COUPONS, list);
      if (isConfigured) {
        Promise.resolve(
          supabase
            .from("coupons")
            .update({ uses_count: list[idx].usageCount })
            .eq("code", list[idx].code.toUpperCase()),
        ).catch((err) => console.warn("[Admin Service] Coupon usage sync warning:", err));
      }
    }
  },

  // --- TESTIMONIALS ---
  getTestimonials(): Testimonial[] {
    return this.get<Testimonial[]>(KEYS.TESTIMONIALS, DEFAULT_TESTIMONIALS).map((t) => ({
      ...t,
      quote: (t.quote || "").replace(/\bquiet pause\b/gi, "peaceful pause"),
    }));
  },

  saveTestimonial(testimonial: Testimonial): Testimonial {
    const list = this.getTestimonials();
    const idx = list.findIndex((t) => t.id === testimonial.id);
    if (idx > -1) {
      list[idx] = testimonial;
    } else {
      list.push(testimonial);
    }
    this.set(KEYS.TESTIMONIALS, list);
    emitCmsEvent("root-testimonials-change", list);
    syncHomepageContentKey("testimonials", list);
    return testimonial;
  },

  deleteTestimonial(id: string): void {
    const list = this.getTestimonials().filter((t) => t.id !== id);
    this.set(KEYS.TESTIMONIALS, list);
    emitCmsEvent("root-testimonials-change", list);
    syncHomepageContentKey("testimonials", list);
  },

  // --- INSTAGRAM GALLERY ---
  getInstagramTiles(): InstagramTile[] {
    const tiles = this.get<InstagramTile[]>(KEYS.INSTAGRAM, DEFAULT_INSTAGRAM);
    return tiles.map((t) => ({
      ...t,
      imageUrl: normalizeAssetUrl(t.imageUrl),
      caption:
        t.id === "insta-2" && /cold[- ]pressed/i.test(t.caption || "")
          ? DEFAULT_INSTAGRAM[1].caption
          : t.id === "insta-4" && /ritual/i.test(t.caption || "")
            ? DEFAULT_INSTAGRAM[3].caption
            : scrubForbiddenTerms(t.caption),
    }));
  },

  saveInstagramTile(tile: InstagramTile): InstagramTile {
    const list = this.getInstagramTiles();
    const idx = list.findIndex((t) => t.id === tile.id);
    if (idx > -1) {
      list[idx] = tile;
    } else {
      list.push(tile);
    }
    this.set(KEYS.INSTAGRAM, list);
    emitCmsEvent("root-instagram-change", list);
    syncHomepageContentKey("instagram_tiles", list);
    return tile;
  },

  deleteInstagramTile(id: string): void {
    const list = this.getInstagramTiles().filter((t) => t.id !== id);
    this.set(KEYS.INSTAGRAM, list);
    emitCmsEvent("root-instagram-change", list);
    syncHomepageContentKey("instagram_tiles", list);
  },

  // --- FEATURED REEL ---
  getFeaturedReel(): FeaturedReel {
    const reel = this.get<FeaturedReel>(KEYS.REEL, DEFAULT_REEL);
    return {
      ...reel,
      title:
        reel.title === "Glow Drops Studio Film" ? DEFAULT_REEL.title : scrubForbiddenTerms(reel.title),
      posterUrl: normalizeAssetUrl(reel.posterUrl),
    };
  },

  saveFeaturedReel(reel: FeaturedReel): FeaturedReel {
    this.set(KEYS.REEL, reel);
    emitCmsEvent("root-reel-change", reel);
    syncHomepageContentKey("featured_reel", reel);
    return reel;
  },

  // --- CONTACT MESSAGES ---
  getContactMessages(): ContactMessage[] {
    return this.get<ContactMessage[]>(KEYS.CONTACTS, DEFAULT_CONTACTS);
  },

  async fetchContactMessages(): Promise<ContactMessage[]> {
    const local = this.getContactMessages();
    if (!isConfigured) return local;
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped: ContactMessage[] = (data as Record<string, unknown>[]).map((row) => ({
          id: String(row.id),
          name: String(row.name || ""),
          email: String(row.email || ""),
          subject: row.subject ? String(row.subject) : "Store Inquiry",
          message: String(row.message || ""),
          createdAt: String(row.created_at || new Date().toISOString()),
          isRead: Boolean(row.is_read),
          replyText: row.reply_text ? String(row.reply_text) : undefined,
          repliedAt: row.replied_at ? String(row.replied_at) : undefined,
        }));
        this.set(KEYS.CONTACTS, mapped);
        return mapped;
      }
    } catch (err) {
      console.warn("[Admin Service] Contact messages fetch warning:", err);
    }
    return local;
  },

  saveContactMessage(
    nameOrObj: string | { name: string; email: string; subject?: string; message: string },
    email?: string,
    subject?: string,
    message?: string,
  ): ContactMessage {
    let name: string;
    let msgEmail: string;
    let msgSubject: string;
    let msgBody: string;

    if (typeof nameOrObj === "object") {
      name = nameOrObj.name;
      msgEmail = nameOrObj.email;
      msgSubject = nameOrObj.subject || "Store Inquiry";
      msgBody = nameOrObj.message;
    } else {
      name = nameOrObj;
      msgEmail = email || "";
      msgSubject = subject || "Store Inquiry";
      msgBody = message || "";
    }

    const list = this.getContactMessages();
    const newMsg: ContactMessage = {
      id: `msg-${Date.now()}`,
      name,
      email: msgEmail,
      subject: msgSubject,
      message: msgBody,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    list.unshift(newMsg);
    this.set(KEYS.CONTACTS, list);

    if (isConfigured) {
      Promise.resolve(
        supabase.from("contact_messages").insert({
          name,
          email: msgEmail,
          subject: msgSubject,
          message: msgBody,
          is_read: false,
        }),
      ).catch((err) => console.warn("[Admin Service] Contact message sync warning:", err));
    }

    return newMsg;
  },

  replyToMessage(id: string, replyText: string): ContactMessage | null {
    const list = this.getContactMessages();
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return null;

    const repliedAt = new Date().toISOString();
    list[idx].isRead = true;
    list[idx].replyText = replyText;
    list[idx].repliedAt = repliedAt;

    this.set(KEYS.CONTACTS, list);

    if (isConfigured) {
      Promise.resolve(
        supabase
          .from("contact_messages")
          .update({ is_read: true, reply_text: replyText, replied_at: repliedAt })
          .eq("id", id),
      )
        .then(async ({ error }) => {
          if (error) {
            await supabase.from("contact_messages").update({ is_read: true }).eq("id", id);
          }
        })
        .catch((err) => console.warn("[Admin Service] Reply sync warning:", err));
    }

    return list[idx];
  },

  markMessageAsRead(id: string): void {
    const list = this.getContactMessages();
    const idx = list.findIndex((m) => m.id === id);
    if (idx > -1) {
      list[idx].isRead = true;
      this.set(KEYS.CONTACTS, list);
      if (isConfigured) {
        Promise.resolve(
          supabase.from("contact_messages").update({ is_read: true }).eq("id", id),
        ).catch((err) => console.warn("[Admin Service] Mark-read sync warning:", err));
      }
    }
  },

  // --- NEWSLETTER SUBSCRIBERS ---
  getNewsletterSubscribers(): NewsletterSubscriber[] {
    return this.get<NewsletterSubscriber[]>(KEYS.SUBSCRIBERS, DEFAULT_SUBSCRIBERS);
  },

  subscribeNewsletter(email: string, source: string = "footer"): boolean {
    const list = this.getNewsletterSubscribers();
    const exists = list.some((s) => s.email.toLowerCase() === email.toLowerCase());
    if (exists) return false;

    list.unshift({
      email,
      createdAt: new Date().toISOString(),
      source,
    });
    this.set(KEYS.SUBSCRIBERS, list);

    if (isConfigured) {
      Promise.resolve(
        supabase
          .from("newsletter")
          .upsert({ email: email.trim().toLowerCase(), is_subscribed: true }, { onConflict: "email" }),
      ).catch((err) => console.warn("[Admin Service] Newsletter sync warning:", err));
    }

    return true;
  },

  saveNewsletterSubscriber(email: string, source: string = "footer"): boolean {
    return this.subscribeNewsletter(email, source);
  },

  // --- HOMEPAGE MEDIA ---
  getHomepageMedia(): HomepageMedia {
    const media = this.get<HomepageMedia>(KEYS.HOMEPAGE_MEDIA, DEFAULT_HOMEPAGE_MEDIA);
    return {
      ...DEFAULT_HOMEPAGE_MEDIA,
      ...(media || {}),
      heroTitle:
        media?.heroTitle === "The Glow Ritual"
          ? DEFAULT_HOMEPAGE_MEDIA.heroTitle
          : scrubForbiddenTerms(media?.heroTitle || DEFAULT_HOMEPAGE_MEDIA.heroTitle || "The Glow Edit"),
      logoUrl: normalizeAssetUrl(media?.logoUrl) || ASSETS.logo,
      heroUrl: normalizeAssetUrl(media?.heroUrl),
      heroPosterUrl: normalizeAssetUrl(media?.heroPosterUrl),
      heroSecondaryUrl: normalizeAssetUrl(media?.heroSecondaryUrl),
      storyImageUrl: normalizeAssetUrl(media?.storyImageUrl),
      sustainabilityImageUrl: normalizeAssetUrl(media?.sustainabilityImageUrl),
    };
  },

  saveHomepageMedia(media: HomepageMedia): HomepageMedia {
    this.set(KEYS.HOMEPAGE_MEDIA, media);
    emitCmsEvent("root-homepage-media-change", media);
    syncHomepageContentKey("homepage_media", media);
    return media;
  },

  // --- FEATURED VIDEOS ---
  getFeaturedVideos(): FeaturedVideo[] {
    const videos = this.get<FeaturedVideo[]>(KEYS.VIDEOS, DEFAULT_VIDEOS);
    return (Array.isArray(videos) ? videos : DEFAULT_VIDEOS).map((v) => ({
      ...v,
      title:
        v.title === "Cold-pressing Saffron Seeds"
          ? DEFAULT_VIDEOS[0].title
          : scrubForbiddenTerms(v.title),
      description:
        v.id === "vid-1" && /extracting pure saffron/i.test(v.description || "")
          ? DEFAULT_VIDEOS[0].description
          : scrubForbiddenTerms(v.description),
      posterUrl: normalizeAssetUrl(v.posterUrl),
    }));
  },

  saveFeaturedVideo(video: FeaturedVideo): FeaturedVideo {
    const list = this.getFeaturedVideos();
    const idx = list.findIndex((v) => v.id === video.id);
    if (idx > -1) {
      list[idx] = video;
    } else {
      list.push(video);
    }
    this.set(KEYS.VIDEOS, list);
    emitCmsEvent("root-videos-change", list);
    syncHomepageContentKey("featured_videos", list);
    return video;
  },

  deleteFeaturedVideo(id: string): void {
    const list = this.getFeaturedVideos().filter((v) => v.id !== id);
    this.set(KEYS.VIDEOS, list);
    emitCmsEvent("root-videos-change", list);
    syncHomepageContentKey("featured_videos", list);
  },

  // --- SALE BANNER CONFIG ---
  getSaleConfig(): SaleConfig {
    return this.get<SaleConfig>(KEYS.SALE_CONFIG, DEFAULT_SALE_CONFIG);
  },

  saveSaleConfig(config: SaleConfig): SaleConfig {
    this.set(KEYS.SALE_CONFIG, config);
    emitCmsEvent("root-sale-change", config);
    syncHomepageContentKey("sale_config", config);
    return config;
  },

  // --- SINGLE ORDER DELIVERY FEE CONFIG ---
  getShippingConfig(): ShippingConfig {
    const saved = this.get<Partial<ShippingConfig>>(KEYS.SHIPPING_CONFIG, DEFAULT_SHIPPING_CONFIG);
    return {
      deliveryFee: Math.max(0, Number(saved?.deliveryFee ?? 0)),
      freeThreshold: Math.max(0, Number(saved?.freeThreshold ?? 0)),
      expressEnabled: Boolean(saved?.expressEnabled),
      expressFee: Math.max(0, Number(saved?.expressFee ?? 0)),
    };
  },

  saveShippingConfig(config: ShippingConfig): ShippingConfig {
    const clean: ShippingConfig = {
      deliveryFee: Math.max(0, Number(config.deliveryFee || 0)),
      freeThreshold: Math.max(0, Number(config.freeThreshold || 0)),
      expressEnabled: Boolean(config.expressEnabled),
      expressFee: Boolean(config.expressEnabled) ? Math.max(0, Number(config.expressFee || 0)) : 0,
    };
    this.set(KEYS.SHIPPING_CONFIG, clean);
    emitCmsEvent("root-shipping-change", clean);
    syncHomepageContentKey("shipping_config", clean);
    return clean;
  },

  // --- INSTAGRAM CONFIG ---
  getInstagramConfig(): InstagramConfig {
    return this.get<InstagramConfig>(KEYS.INSTAGRAM_CONFIG, DEFAULT_INSTAGRAM_CONFIG);
  },

  saveInstagramConfig(config: InstagramConfig): InstagramConfig {
    this.set(KEYS.INSTAGRAM_CONFIG, config);
    const publicConfig = stripInstagramSecrets(config);
    emitCmsEvent("root-instagram-config-change", publicConfig);
    syncHomepageContentKey("instagram_config", publicConfig);
    syncPrivateSettingsKey("instagram_secrets", { accessToken: config.accessToken || "" });
    return config;
  },

  // --- HOMEPAGE WRITTEN COPY ---
  getHomepageCopy(): HomepageCopy {
    const saved = this.get<Partial<HomepageCopy>>(KEYS.HOMEPAGE_COPY, DEFAULT_HOMEPAGE_COPY);
    return upgradeLegacyHomepageCopy({
      ...DEFAULT_HOMEPAGE_COPY,
      ...(saved || {}),
      marqueeItems:
        Array.isArray(saved?.marqueeItems) && saved.marqueeItems.length > 0
          ? saved.marqueeItems
          : DEFAULT_HOMEPAGE_COPY.marqueeItems,
      whyRootPillars:
        Array.isArray(saved?.whyRootPillars) && saved.whyRootPillars.length > 0
          ? saved.whyRootPillars
          : DEFAULT_HOMEPAGE_COPY.whyRootPillars,
      howToUseSteps:
        Array.isArray(saved?.howToUseSteps) && saved.howToUseSteps.length > 0
          ? saved.howToUseSteps
          : DEFAULT_HOMEPAGE_COPY.howToUseSteps,
      sustainabilityItems:
        Array.isArray(saved?.sustainabilityItems) && saved.sustainabilityItems.length > 0
          ? saved.sustainabilityItems
          : DEFAULT_HOMEPAGE_COPY.sustainabilityItems,
    });
  },

  saveHomepageCopy(copy: HomepageCopy): HomepageCopy {
    this.set(KEYS.HOMEPAGE_COPY, copy);
    emitCmsEvent("root-homepage-copy-change", copy);
    syncHomepageContentKey("homepage_copy", copy);
    return copy;
  },

  resetHomepageCopy(): HomepageCopy {
    return this.saveHomepageCopy(DEFAULT_HOMEPAGE_COPY);
  },

  // --- MANUAL ADMIN ALLOWLIST PERMISSIONS ---
  getAdminPermissions(): AdminPermissionEntry[] {
    const saved = this.get<AdminPermissionEntry[]>(KEYS.ADMIN_PERMISSIONS, DEFAULT_ADMIN_PERMISSIONS);
    const map = new Map<string, AdminPermissionEntry>();
    map.set(ADMIN_EMAIL, {
      email: ADMIN_EMAIL,
      role: "admin",
      addedBy: "system",
      createdAt: DEFAULT_ADMIN_PERMISSIONS[0].createdAt,
      isOwner: true,
    });

    if (Array.isArray(saved)) {
      for (const entry of saved) {
        const cleanEmail = (entry?.email || "").trim().toLowerCase();
        if (!cleanEmail || cleanEmail === ADMIN_EMAIL) continue;
        map.set(cleanEmail, {
          email: cleanEmail,
          role: entry.role === "revoked" ? "revoked" : "admin",
          addedBy: entry.addedBy || ADMIN_EMAIL,
          createdAt: entry.createdAt || new Date().toISOString(),
          updatedAt: entry.updatedAt,
          isOwner: false,
        });
      }
    }
    return Array.from(map.values());
  },

  async fetchAdminPermissions(): Promise<AdminPermissionEntry[]> {
    const local = this.getAdminPermissions();
    if (!isConfigured) return local;
    try {
      const { data, error } = await supabase
        .from("admin_permissions")
        .select("email, role, added_by, created_at, updated_at")
        .order("created_at", { ascending: true });
      if (!error && Array.isArray(data)) {
        const mapped: AdminPermissionEntry[] = (data as Record<string, unknown>[]).map((row) => {
          const email = String(row.email || "").trim().toLowerCase();
          return {
            email,
            role: email === ADMIN_EMAIL || row.role === "admin" ? "admin" : "revoked",
            addedBy: row.added_by ? String(row.added_by) : "system",
            createdAt: String(row.created_at || new Date().toISOString()),
            updatedAt: row.updated_at ? String(row.updated_at) : undefined,
            isOwner: email === ADMIN_EMAIL,
          };
        });
        const sorted = mapped.some((m) => m.email === ADMIN_EMAIL)
          ? mapped
          : [...DEFAULT_ADMIN_PERMISSIONS, ...mapped];
        this.set(KEYS.ADMIN_PERMISSIONS, sorted);
        return sorted;
      }
    } catch (err) {
      console.warn("[Admin Service] Admin permissions fetch warning:", err);
    }
    return local;
  },

  async addAdminPermission(
    emailInput: string,
    addedBy: string = ADMIN_EMAIL,
  ): Promise<{ entry: AdminPermissionEntry | null; error?: string }> {
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { entry: null, error: "Enter a valid email address." };
    }
    if (cleanEmail === ADMIN_EMAIL) {
      return { entry: null, error: `${ADMIN_EMAIL} is already permanent Owner Admin.` };
    }

    const now = new Date().toISOString();
    const newEntry: AdminPermissionEntry = {
      email: cleanEmail,
      role: "admin",
      addedBy: addedBy.trim().toLowerCase() || ADMIN_EMAIL,
      createdAt: now,
      updatedAt: now,
      isOwner: false,
    };

    if (isConfigured) {
      const { error } = await supabase.from("admin_permissions").upsert(
        {
          email: cleanEmail,
          role: "admin",
          added_by: newEntry.addedBy,
          updated_at: now,
        },
        { onConflict: "email" },
      );
      if (error) {
        return { entry: null, error: error.message };
      }
    }

    const current = this.getAdminPermissions().filter((e) => e.email !== cleanEmail);
    const updated = [...current, newEntry];
    this.set(KEYS.ADMIN_PERMISSIONS, updated);

    // Sync any cached user entry cleanly in test/local mode
    const localMatch = this.getUsers().find((u) => u.email.toLowerCase() === cleanEmail);
    if (localMatch) {
      this.updateUserRole(localMatch.id, "admin");
    }

    return { entry: newEntry };
  },

  async setAdminPermissionRole(
    emailInput: string,
    role: "admin" | "revoked",
  ): Promise<{ entry: AdminPermissionEntry | null; error?: string }> {
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      return { entry: null, error: "Email is required." };
    }
    if (cleanEmail === ADMIN_EMAIL) {
      return {
        entry: null,
        error: `${ADMIN_EMAIL} is permanently locked as Owner Admin and cannot be revoked.`,
      };
    }

    const now = new Date().toISOString();
    if (isConfigured) {
      const { error } = await supabase
        .from("admin_permissions")
        .update({ role, updated_at: now })
        .eq("email", cleanEmail);
      if (error) {
        return { entry: null, error: error.message };
      }
    }

    const list = this.getAdminPermissions();
    const idx = list.findIndex((e) => e.email === cleanEmail);
    if (idx === -1) {
      return { entry: null, error: "Email not found in permission list." };
    }
    const updatedEntry: AdminPermissionEntry = { ...list[idx], role, updatedAt: now };
    list[idx] = updatedEntry;
    this.set(KEYS.ADMIN_PERMISSIONS, list);

    const localMatch = this.getUsers().find((u) => u.email.toLowerCase() === cleanEmail);
    if (localMatch) {
      this.updateUserRole(localMatch.id, role === "admin" ? "admin" : "customer");
    }

    return { entry: updatedEntry };
  },

  async deleteAdminPermission(
    emailInput: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      return { ok: false, error: "Email is required." };
    }
    if (cleanEmail === ADMIN_EMAIL) {
      return {
        ok: false,
        error: `${ADMIN_EMAIL} is permanently locked as Owner Admin and cannot be deleted.`,
      };
    }

    if (isConfigured) {
      const { error } = await supabase
        .from("admin_permissions")
        .delete()
        .eq("email", cleanEmail);
      if (error) {
        return { ok: false, error: error.message };
      }
    }

    const remaining = this.getAdminPermissions().filter((e) => e.email !== cleanEmail);
    this.set(KEYS.ADMIN_PERMISSIONS, remaining);

    const localMatch = this.getUsers().find((u) => u.email.toLowerCase() === cleanEmail);
    if (localMatch) {
      this.updateUserRole(localMatch.id, "customer");
    }

    return { ok: true };
  },

  // --- ROLE PERMISSIONS ---
  getUsers(): UserProfile[] {
    const fallback = isConfigured ? [] : DEFAULT_USERS;
    const list = this.get<UserProfile[]>(KEYS.USERS, fallback);
    return list.map((u) => {
      const email = (u.email || "").trim().toLowerCase();
      const isPermanentOwner = email === ADMIN_EMAIL || u.id === "usr-admin";
      return {
        ...u,
        email: u.id === "usr-admin" ? ADMIN_EMAIL : email,
        role: isPermanentOwner ? "admin" : u.role === "admin" ? "admin" : "customer",
      };
    });
  },

  updateUserRole(id: string, role: "customer" | "admin"): UserProfile | null {
    const list = this.getUsers();
    const idx = list.findIndex((u) => u.id === id);
    if (idx === -1) return null;

    const targetEmail = (list[idx].email || "").trim().toLowerCase();
    const isPermanentOwner = targetEmail === ADMIN_EMAIL || list[idx].id === "usr-admin";
    if (isPermanentOwner && role !== "admin") {
      return null;
    }

    list[idx].role = isPermanentOwner ? "admin" : role;
    this.set(KEYS.USERS, list);

    if (isConfigured && /^[0-9a-f-]{36}$/i.test(id)) {
      Promise.resolve(supabase.from("profiles").update({ role: list[idx].role }).eq("id", id)).catch(
        (err) => console.warn("[Admin Service] Role update sync warning:", err),
      );
    }
    return list[idx];
  },

  async setUserRole(
    id: string,
    role: "customer" | "admin",
  ): Promise<{ user: UserProfile | null; error?: string }> {
    const list = this.getUsers();
    const idx = list.findIndex((u) => u.id === id);
    if (idx === -1) {
      return { user: null, error: "User profile not found." };
    }

    const targetEmail = (list[idx].email || "").trim().toLowerCase();
    const isPermanentOwner = targetEmail === ADMIN_EMAIL || list[idx].id === "usr-admin";
    if (isPermanentOwner && role !== "admin") {
      return {
        user: null,
        error: `${ADMIN_EMAIL} is permanently locked as Owner Admin and cannot be revoked.`,
      };
    }

    const nextRole: "admin" | "customer" = isPermanentOwner ? "admin" : role;
    if (isConfigured && /^[0-9a-f-]{36}$/i.test(id)) {
      const { error } = await supabase.from("profiles").update({ role: nextRole }).eq("id", id);
      if (error) {
        return { user: null, error: error.message };
      }
    }

    list[idx].role = nextRole;
    this.set(KEYS.USERS, list);
    return { user: list[idx] };
  },

  async grantAdminByEmail(
    emailInput: string,
  ): Promise<{ user: UserProfile | null; error?: string }> {
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { user: null, error: "Enter a valid Gmail/email address." };
    }
    if (cleanEmail === ADMIN_EMAIL) {
      return { user: null, error: `${ADMIN_EMAIL} is already permanent Owner Admin.` };
    }

    if (isConfigured) {
      const { data: existing, error: lookupError } = await supabase
        .from("profiles")
        .select("id, email, full_name, created_at, role")
        .ilike("email", cleanEmail)
        .is("deleted_at", null)
        .maybeSingle();

      if (lookupError) {
        return { user: null, error: lookupError.message };
      }
      if (!existing) {
        return {
          user: null,
          error: `No registered account found for ${cleanEmail}. Ask them to sign in once with Google first.`,
        };
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ role: "admin" })
        .eq("id", existing.id);
      if (updateError) {
        return { user: null, error: updateError.message };
      }

      const promoted: UserProfile = {
        id: String(existing.id),
        email: String(existing.email).toLowerCase(),
        fullName: existing.full_name ? String(existing.full_name) : undefined,
        createdAt: String(existing.created_at || new Date().toISOString()),
        role: "admin",
      };
      const updatedList = [
        promoted,
        ...this.getUsers().filter((u) => u.id !== promoted.id && u.email !== promoted.email),
      ];
      this.set(KEYS.USERS, updatedList);
      return { user: promoted };
    }

    const localMatch = this.getUsers().find((u) => u.email.toLowerCase() === cleanEmail);
    if (!localMatch) {
      return { user: null, error: `No user found with email ${cleanEmail}.` };
    }
    const updated = this.updateUserRole(localMatch.id, "admin");
    return { user: updated };
  },

  // --- HOMEPAGE SECTION VISIBILITY ---
  getSectionVisibility(): HomepageSectionVisibility {
    const saved = this.get<HomepageSectionVisibility>(
      KEYS.SECTION_VISIBILITY,
      DEFAULT_SECTION_VISIBILITY,
    );
    return { ...DEFAULT_SECTION_VISIBILITY, ...(saved || {}) };
  },

  saveSectionVisibility(visibility: HomepageSectionVisibility): HomepageSectionVisibility {
    this.set(KEYS.SECTION_VISIBILITY, visibility);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("root-visibility-change", { detail: visibility }));
    }
    if (isConfigured) {
      Promise.resolve(
        supabase
          .from("homepage_content")
          .upsert({ key: "section_visibility", content: visibility }, { onConflict: "key" }),
      ).catch((err) => console.warn("[Admin Service] Section visibility sync warning:", err));
    }
    return visibility;
  },

  // --- CONTACT SETTINGS ---
  getContactSettings(): ContactSettings {
    const settings = this.get<ContactSettings>(KEYS.CONTACT_SETTINGS, DEFAULT_CONTACT_SETTINGS);
    const legacyAddress =
      !settings.address ||
      settings.address === "Handcrafted in small batches · India" ||
      /root studio/i.test(settings.address);
    return {
      ...DEFAULT_CONTACT_SETTINGS,
      ...settings,
      address: legacyAddress ? DEFAULT_CONTACT_SETTINGS.address : settings.address,
    };
  },

  saveContactSettings(settings: ContactSettings): ContactSettings {
    this.set(KEYS.CONTACT_SETTINGS, settings);
    const publicSettings = stripContactSecrets(settings);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("root-settings-change", { detail: publicSettings }));
    }
    if (isConfigured) {
      syncHomepageContentKey("contact_settings", publicSettings);
      syncPrivateSettingsKey("whatsapp_secrets", {
        whatsappCallmebotKey: settings.whatsappCallmebotKey || "",
        whatsappWebhookUrl: settings.whatsappWebhookUrl || "",
      });
      syncPrivateSettingsKey("email_secrets", {
        resendApiKey: settings.resendApiKey || "",
        brevoApiKey: settings.brevoApiKey || "",
        emailWebhookUrl: settings.emailWebhookUrl || "",
      });
    }
    return settings;
  },

  async saveContactSettingsAsync(
    settings: ContactSettings,
  ): Promise<{ settings: ContactSettings; error?: string }> {
    this.set(KEYS.CONTACT_SETTINGS, settings);
    const publicSettings = stripContactSecrets(settings);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("root-settings-change", { detail: publicSettings }));
    }
    if (isConfigured) {
      try {
        const [{ error: publicError }, { error: privateError }, { error: emailError }] =
          await Promise.all([
            supabase
              .from("homepage_content")
              .upsert({ key: "contact_settings", content: publicSettings }, { onConflict: "key" }),
            supabase.from("private_settings").upsert(
              {
                key: "whatsapp_secrets",
                content: {
                  whatsappCallmebotKey: settings.whatsappCallmebotKey || "",
                  whatsappWebhookUrl: settings.whatsappWebhookUrl || "",
                },
              },
              { onConflict: "key" },
            ),
            supabase.from("private_settings").upsert(
              {
                key: "email_secrets",
                content: {
                  resendApiKey: settings.resendApiKey || "",
                  brevoApiKey: settings.brevoApiKey || "",
                  emailWebhookUrl: settings.emailWebhookUrl || "",
                },
              },
              { onConflict: "key" },
            ),
          ]);
        if (publicError || privateError || emailError) {
          return {
            settings,
            error: publicError?.message || privateError?.message || emailError?.message,
          };
        }
      } catch (err) {
        return {
          settings,
          error: err instanceof Error ? err.message : "Failed to save settings to Supabase",
        };
      }
    }
    return { settings };
  },

  async loadPrivateSettingsAsync(): Promise<{
    whatsappCallmebotKey: string;
    whatsappWebhookUrl: string;
    resendApiKey: string;
    brevoApiKey: string;
    emailWebhookUrl: string;
    instagramAccessToken: string;
  }> {
    const currentContact = this.getContactSettings();
    const currentInsta = this.getInstagramConfig();
    const fallback = {
      whatsappCallmebotKey: currentContact.whatsappCallmebotKey || "",
      whatsappWebhookUrl: currentContact.whatsappWebhookUrl || "",
      resendApiKey: currentContact.resendApiKey || "",
      brevoApiKey: currentContact.brevoApiKey || "",
      emailWebhookUrl: currentContact.emailWebhookUrl || "",
      instagramAccessToken: currentInsta.accessToken || "",
    };

    if (!isConfigured) return fallback;

    try {
      const { data, error } = await supabase
        .from("private_settings")
        .select("key, content");
      if (!error && Array.isArray(data)) {
        const result = { ...fallback };
        let nextContact = { ...currentContact };
        for (const row of data as { key: string; content: Record<string, unknown> }[]) {
          if (row.key === "whatsapp_secrets" && row.content) {
            result.whatsappCallmebotKey = String(row.content.whatsappCallmebotKey || "");
            result.whatsappWebhookUrl = String(row.content.whatsappWebhookUrl || "");
            nextContact = {
              ...nextContact,
              whatsappCallmebotKey: result.whatsappCallmebotKey,
              whatsappWebhookUrl: result.whatsappWebhookUrl,
            };
          } else if (row.key === "email_secrets" && row.content) {
            result.resendApiKey = String(row.content.resendApiKey || "");
            result.brevoApiKey = String(row.content.brevoApiKey || "");
            result.emailWebhookUrl = String(row.content.emailWebhookUrl || "");
            nextContact = {
              ...nextContact,
              resendApiKey: result.resendApiKey,
              brevoApiKey: result.brevoApiKey,
              emailWebhookUrl: result.emailWebhookUrl,
            };
          } else if (row.key === "instagram_secrets" && row.content) {
            result.instagramAccessToken = String(row.content.accessToken || "");
            this.set(KEYS.INSTAGRAM_CONFIG, {
              ...currentInsta,
              accessToken: result.instagramAccessToken,
            });
          }
        }
        this.set(KEYS.CONTACT_SETTINGS, nextContact);
        return result;
      }
    } catch (err) {
      console.warn("[Admin Service] Private settings load warning:", err);
    }
    return fallback;
  },

  toggleSectionVisibility(sectionKey: keyof HomepageSectionVisibility): HomepageSectionVisibility {
    const current = this.getSectionVisibility();
    const updated = {
      ...current,
      [sectionKey]: !current[sectionKey],
    };
    return this.saveSectionVisibility(updated);
  },

  setAllSectionsVisibility(isVisible: boolean): HomepageSectionVisibility {
    const updated: HomepageSectionVisibility = {
      hero: isVisible,
      marquee: isVisible,
      story: isVisible,
      featured: isVisible,
      ingredients: isVisible,
      whyRoot: isVisible,
      howToUse: isVisible,
      film: isVisible,
      videos: isVisible,
      testimonials: isVisible,
      sustainability: isVisible,
      instagram: isVisible,
      newsletter: isVisible,
    };
    return this.saveSectionVisibility(updated);
  },

  resetSectionVisibility(): HomepageSectionVisibility {
    return this.saveSectionVisibility(DEFAULT_SECTION_VISIBILITY);
  },

  async fetchCoupons(): Promise<Coupon[]> {
    const local = this.getCoupons();
    if (!isConfigured) return local;
    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .is("deleted_at", null);
      if (!error && data && data.length > 0) {
        const localMap = new Map(local.map((c) => [c.code.toUpperCase(), c]));
        const mapped: Coupon[] = (data as Record<string, unknown>[]).map((c) => {
          const code = String(c.code || "").toUpperCase();
          const prev = localMap.get(code);
          return {
            code,
            type: c.discount_type === "fixed_amount" ? "flat" : "percentage",
            target:
              c.discount_target === "shipping"
                ? "shipping"
                : c.discount_target === "order"
                  ? "order"
                  : prev?.target || "order",
            value: Number(c.discount_value ?? 0),
            isActive: Boolean(c.is_active),
            usageCount: Number(c.uses_count ?? 0),
            maxUses: c.max_uses !== null && c.max_uses !== undefined ? Number(c.max_uses) : undefined,
            minOrderAmount:
              c.min_order_amount !== null &&
              c.min_order_amount !== undefined &&
              Number(c.min_order_amount) > 0
                ? Number(c.min_order_amount)
                : undefined,
            minQuantity:
              c.min_quantity !== null && c.min_quantity !== undefined && Number(c.min_quantity) > 0
                ? Number(c.min_quantity)
                : prev?.minQuantity,
            conditionLogic:
              c.condition_logic === "any" || c.condition_logic === "all"
                ? (c.condition_logic as "all" | "any")
                : prev?.conditionLogic,
            applyToExpress:
              typeof c.apply_to_express === "boolean" ? c.apply_to_express : prev?.applyToExpress,
            expiresAt: c.end_date ? String(c.end_date) : undefined,
          };
        });
        this.set(KEYS.COUPONS, mapped);
        return mapped;
      }
    } catch (err) {
      console.warn("[Admin Service] Coupon fetch warning:", err);
    }
    return local;
  },

  async fetchNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    const local = this.getNewsletterSubscribers();
    if (!isConfigured) return local;
    try {
      const { data, error } = await supabase
        .from("newsletter")
        .select("*")
        .eq("is_subscribed", true)
        .order("created_at", { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped: NewsletterSubscriber[] = (data as Record<string, unknown>[]).map((n) => ({
          email: String(n.email || ""),
          createdAt: String(n.created_at || new Date().toISOString()),
          source: "supabase",
        }));
        this.set(KEYS.SUBSCRIBERS, mapped);
        return mapped;
      }
    } catch (err) {
      console.warn("[Admin Service] Newsletter fetch warning:", err);
    }
    return local;
  },

  async fetchUsers(): Promise<UserProfile[]> {
    const local = this.getUsers();
    if (!isConfigured) return local;
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });
      if (!error && data) {
        const mapped: UserProfile[] = (data as Record<string, unknown>[]).map((u) => {
          const email = String(u.email || "").toLowerCase();
          return {
            id: String(u.id),
            email,
            fullName: u.full_name ? String(u.full_name) : undefined,
            createdAt: String(u.created_at || new Date().toISOString()),
            role: email === ADMIN_EMAIL || u.role === "admin" ? "admin" : "customer",
          };
        });
        this.set(KEYS.USERS, mapped);
        return mapped;
      }
    } catch (err) {
      console.warn("[Admin Service] Profiles fetch warning:", err);
    }
    return local;
  },

  async syncFromSupabase(): Promise<void> {
    if (!isConfigured || typeof window === "undefined") return;
    try {
      await this.fetchCoupons();
      const { data: cmsRows, error } = await supabase.from("homepage_content").select("*");
      if (!error && cmsRows && cmsRows.length > 0) {
        for (const row of cmsRows as { key: string; content: unknown }[]) {
          if (row.key === "homepage_media" && row.content) {
            this.set(KEYS.HOMEPAGE_MEDIA, row.content);
            emitCmsEvent("root-homepage-media-change", this.getHomepageMedia());
          } else if (row.key === "section_visibility" && row.content) {
            this.set(KEYS.SECTION_VISIBILITY, row.content);
            emitCmsEvent("root-visibility-change", row.content);
          } else if (row.key === "contact_settings" && row.content) {
            const existing = this.getContactSettings();
            const mergedContact: ContactSettings = {
              ...DEFAULT_CONTACT_SETTINGS,
              ...stripContactSecrets(row.content as ContactSettings),
              whatsappCallmebotKey: existing.whatsappCallmebotKey || "",
              whatsappWebhookUrl: existing.whatsappWebhookUrl || "",
              resendApiKey: existing.resendApiKey || "",
              brevoApiKey: existing.brevoApiKey || "",
              emailWebhookUrl: existing.emailWebhookUrl || "",
            };
            this.set(KEYS.CONTACT_SETTINGS, mergedContact);
            emitCmsEvent("root-settings-change", stripContactSecrets(this.getContactSettings()));
          } else if (row.key === "testimonials" && Array.isArray(row.content)) {
            this.set(KEYS.TESTIMONIALS, row.content);
            emitCmsEvent("root-testimonials-change", this.getTestimonials());
          } else if (row.key === "instagram_tiles" && Array.isArray(row.content)) {
            this.set(KEYS.INSTAGRAM, row.content);
            emitCmsEvent("root-instagram-change", this.getInstagramTiles());
          } else if (row.key === "featured_videos" && Array.isArray(row.content)) {
            this.set(KEYS.VIDEOS, row.content);
            emitCmsEvent("root-videos-change", this.getFeaturedVideos());
          } else if (row.key === "featured_reel" && row.content) {
            this.set(KEYS.REEL, row.content);
            emitCmsEvent("root-reel-change", this.getFeaturedReel());
          } else if (row.key === "instagram_config" && row.content) {
            const existingInsta = this.getInstagramConfig();
            const mergedInsta: InstagramConfig = {
              ...DEFAULT_INSTAGRAM_CONFIG,
              ...stripInstagramSecrets(row.content as InstagramConfig),
              accessToken: existingInsta.accessToken || "",
            };
            this.set(KEYS.INSTAGRAM_CONFIG, mergedInsta);
            emitCmsEvent("root-instagram-config-change", stripInstagramSecrets(mergedInsta));
          } else if (row.key === "sale_config" && row.content) {
            this.set(KEYS.SALE_CONFIG, row.content);
            emitCmsEvent("root-sale-change", row.content);
          } else if (row.key === "shipping_config" && row.content) {
            this.set(KEYS.SHIPPING_CONFIG, row.content);
            emitCmsEvent("root-shipping-change", row.content);
          } else if (row.key === "homepage_copy" && row.content) {
            this.set(KEYS.HOMEPAGE_COPY, row.content);
            emitCmsEvent("root-homepage-copy-change", this.getHomepageCopy());
          }
        }
      }
    } catch (err) {
      console.warn("[Admin Service] Supabase CMS hydration warning:", err);
    }
  },
};
