export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  phone?: string;
  createdAt: string;
  role?: "customer" | "admin";
}

export interface ProductVariant {
  id: string;
  name: string; // e.g. "15 ml", "50 ml"
  sku: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image?: string;
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  price: number;
  compareAtPrice?: number;
  saleBadge?: string;
  size: string;
  image: string;
  altImage?: string;
  short: string;
  benefits: string[];
  ingredients: string[];
  directions: string[];
  howToUse: string[];
  shelfLife: string;
  category: string;
  sku?: string;
  stock?: number;
  images?: string[];
  collections?: string[];
  variants?: ProductVariant[];
  isFeatured?: boolean;
  isTrending?: boolean;
}

export interface CartItem {
  productSlug: string;
  qty: number;
  product: Product;
}

export interface OrderItem {
  id?: string;
  orderId?: string;
  productSlug: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  userId?: string;
  email: string;
  fullName: string;
  address: string;
  city: string;
  state?: string;
  postalCode: string;
  phone: string;
  totalAmount: number;
  subtotal?: number;
  discountAmount?: number;
  shippingCost?: number;
  taxAmount?: number;
  couponCode?: string;
  paymentMethod?: "cod" | "upi" | "card";
  paymentStatus?: "pending" | "collected" | "completed" | "failed" | "refunded";
  status:
    | "pending"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "return_requested"
    | "returned"
    | "refunded";
  createdAt: string;
  items?: OrderItem[];
  // Extended fields for Tracking, Returns, and Refund Status
  trackingNumber?: string;
  trackingUrl?: string;
  carrier?: string;
  trackingTimeline?: { status: string; date: string; description: string }[];
  returnReason?: string;
  returnDetails?: string;
  refundStatus?: "none" | "requested" | "approved" | "processed" | "rejected";
  refundAmount?: number;
}

export interface AppError {
  code: string;
  message: string;
  originalError?: unknown;
}

export interface SessionUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    [key: string]: unknown;
  };
  created_at?: string;
}

export interface SupabaseSession {
  user: SessionUser | null;
  [key: string]: unknown;
}

export interface Coupon {
  code: string;
  type: "percentage" | "flat";
  /** Whether the discount applies to the product subtotal ("order") or delivery fee ("shipping"). */
  target?: "order" | "shipping";
  value: number;
  isActive: boolean;
  usageCount: number;
  maxUses?: number;
  minOrderAmount?: number;
  /** Minimum total item quantity in bag required to unlock this coupon. */
  minQuantity?: number;
  /** How minOrderAmount and minQuantity combine when both are set: "all" (AND) or "any" (OR). */
  conditionLogic?: "all" | "any";
  /** When target === "shipping", whether Express shipping is also discounted/free. */
  applyToExpress?: boolean;
  expiresAt?: string;
}

export interface Testimonial {
  id: string;
  imageUrl?: string;
  quote: string;
  name: string;
  city: string;
  isPublished: boolean;
  rating?: number;
  createdAt: string;
}

export interface InstagramTile {
  id: string;
  imageUrl: string;
  likesCount?: number;
  caption?: string;
  linkUrl?: string;
}

export interface FeaturedReel {
  videoUrl: string;
  posterUrl: string;
  title: string;
  duration: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  replyText?: string;
  repliedAt?: string;
}

export interface NewsletterSubscriber {
  email: string;
  createdAt: string;
  source?: string;
}

export interface HomepageMedia {
  logoUrl?: string;
  heroType: "image" | "video";
  heroUrl: string;
  heroPosterUrl?: string;
  heroSecondaryUrl?: string;
  heroTitle?: string;
  storyImageUrl?: string;
  sustainabilityImageUrl?: string;
}

export interface FeaturedVideo {
  id: string;
  videoUrl: string;
  posterUrl?: string;
  title: string;
  description?: string;
  duration?: string;
  isPublished?: boolean;
}

export interface InstagramConfig {
  useApi: boolean;
  accessToken?: string;
  userId?: string;
  username?: string;
  autoRefresh?: boolean;
  lastSynced?: string;
}

export interface HomepageSectionVisibility {
  hero: boolean;
  marquee: boolean;
  story: boolean;
  featured: boolean;
  ingredients: boolean;
  whyRoot: boolean;
  howToUse: boolean;
  film: boolean;
  videos: boolean;
  testimonials: boolean;
  sustainability: boolean;
  instagram: boolean;
  newsletter: boolean;
}

export interface ContactSettings {
  brandName?: string;
  tagline?: string;
  gstin?: string;
  defaultCarrier?: string;
  email: string;
  instagramUrl: string;
  phone: string;
  address: string;
  whatsappNumber?: string;
  whatsappOrdersEnabled?: boolean;
  whatsappCallmebotKey?: string;
  whatsappWebhookUrl?: string;
  emailNotificationsEnabled?: boolean;
  notificationEmail?: string;
  resendApiKey?: string;
  brevoApiKey?: string;
  emailWebhookUrl?: string;
  emailSenderAddress?: string;
}

export interface SaleConfig {
  enabled: boolean;
  bannerText: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface ShippingConfig {
  /** Single flat delivery fee charged once per order (never per product). 0 = free delivery. */
  deliveryFee: number;
  /** Optional minimum subtotal above which standard delivery becomes complimentary (0 = disabled). */
  freeThreshold?: number;
  /** Optional express delivery option toggle & per-order fee (disabled by default for single flat fee). */
  expressEnabled?: boolean;
  expressFee?: number;
}

export interface AdminPermissionEntry {
  email: string;
  role: "admin" | "revoked";
  addedBy?: string;
  createdAt: string;
  updatedAt?: string;
  isOwner?: boolean;
}

export interface HomepageCopy {
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  marqueeItems: string[];
  storyEyebrow: string;
  storyTitlePrefix: string;
  storyTitleAccent: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyCta: string;
  featuredEyebrow: string;
  featuredTitle: string;
  featuredCta: string;
  ingredientsEyebrow: string;
  ingredientsTitleLine1: string;
  ingredientsTitleAccent: string;
  ingredientsSubtitle: string;
  whyRootEyebrow: string;
  whyRootTitle: string;
  whyRootPillars: { number: string; title: string; description: string }[];
  howToUseEyebrow: string;
  howToUseTitle: string;
  howToUseSteps: { numeral: string; title: string; description: string }[];
  filmEyebrow: string;
  filmTitle: string;
  filmSubtitle: string;
  filmCta: string;
  testimonialsEyebrow: string;
  sustainabilityEyebrow: string;
  sustainabilityTitle: string;
  sustainabilityItems: { title: string; description: string }[];
  instagramTitle: string;
  instagramCta: string;
  newsletterEyebrow: string;
  newsletterTitleLine1: string;
  newsletterTitleAccent: string;
  newsletterPlaceholder: string;
  newsletterButton: string;
}
