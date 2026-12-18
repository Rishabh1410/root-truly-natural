import { ingredients, products, ASSETS } from "@/data/products";
import { COMPANY_DETAILS } from "@/lib/constants";
import { getCanonicalBaseUrl, toAbsoluteSiteUrl } from "@/lib/seo";
import { useContactSettings } from "@/hooks/useContactSettings";
import { useHomepageMedia } from "@/hooks/useCmsData";

interface StructuredDataProps {
  data: Record<string, unknown>;
}

export function StructuredData({ data }: StructuredDataProps) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

export function OrganizationSchema() {
  const siteUrl = getCanonicalBaseUrl();
  const settings = useContactSettings();
  const media = useHomepageMedia();
  const logoSrc = toAbsoluteSiteUrl(media.logoUrl || ASSETS.logo);
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    url: siteUrl,
    name: settings.brandName || COMPANY_DETAILS.legalName,
    alternateName: ["Root — Truly Natural", "Root Herbal Skincare", "trulyroot"],
    logo: {
      "@type": "ImageObject",
      url: logoSrc,
      caption: `${settings.brandName || COMPANY_DETAILS.brandName} Logo`,
    },
    ...(settings.instagramUrl ? { sameAs: [settings.instagramUrl] } : {}),
    description:
      "100% pure, plant-based Ayurvedic herbal skincare and hair care handmade in small batches in India — Glow Drops, Glow Face Pack, Herbal Hair Oil, and Herbal Shampoo.",
    foundingLocation: {
      "@type": "Place",
      name: "Pratapgarh, Uttar Pradesh, India",
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    knowsAbout: [
      "Herbal Skincare",
      "Ayurvedic Skincare",
      "Herbal Hair Care",
      "Botanical Formulations",
      "Small Batch Natural Skincare",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: settings.email || COMPANY_DETAILS.supportEmail,
      contactType: "customer support",
      availableLanguage: ["English", "Hindi"],
    },
  };
  return <StructuredData data={data} />;
}

export function WebSiteSchema() {
  const siteUrl = getCanonicalBaseUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: COMPANY_DETAILS.legalName,
    inLanguage: "en-IN",
    description:
      "100% pure, plant-based herbal skincare and Ayurvedic hair care handmade in small batches in India.",
    publisher: { "@id": `${siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
  return <StructuredData data={data} />;
}

export function LocalBusinessSchema() {
  const siteUrl = getCanonicalBaseUrl();
  const settings = useContactSettings();
  const data = {
    "@context": "https://schema.org",
    "@type": ["HealthAndBeautyBusiness", "LocalBusiness"],
    name: COMPANY_DETAILS.legalName,
    description:
      "The Root Headquarter — handmade 100% pure Ayurvedic herbal skincare and hair care formulations.",
    image: toAbsoluteSiteUrl(ASSETS.collection),
    url: siteUrl,
    ...(settings.phone ? { telephone: settings.phone } : {}),
    email: settings.email || COMPANY_DETAILS.supportEmail,
    priceRange: "₹₹",
    areaServed: "IN",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address || COMPANY_DETAILS.facilityAddress,
      addressLocality: "Katra Gulab Singh, Pratapgarh",
      addressRegion: "Uttar Pradesh",
      postalCode: "230402",
      addressCountry: "IN",
    },
  };
  return <StructuredData data={data} />;
}

interface ProductSchemaProps {
  productSlug: string;
}

export function ProductSchema({ productSlug }: ProductSchemaProps) {
  const prod = products.find((p) => p.slug === productSlug);
  if (!prod) return null;

  const siteUrl = getCanonicalBaseUrl();
  const productUrl = `${siteUrl}/product/${prod.slug}`;
  const imageUrl = toAbsoluteSiteUrl(prod.image);
  const categoryName = prod.category === "hair" ? "Herbal Hair Care" : "Herbal Skincare";

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: prod.name,
    url: productUrl,
    image: imageUrl,
    category: categoryName,
    description: prod.short || prod.tagline,
    sku: prod.sku || prod.slug,
    material: (prod.ingredients || []).join(", "),
    brand: {
      "@type": "Brand",
      name: COMPANY_DETAILS.legalName,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: prod.price,
      availability:
        prod.stock === undefined || prod.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: COMPANY_DETAILS.legalName,
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 3,
            maxValue: 5,
            unitCode: "DAY",
          },
        },
      },
    },
  };
  return <StructuredData data={data} />;
}

export function ProductListSchema() {
  const siteUrl = getCanonicalBaseUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Root Herbal Skincare & Ayurvedic Hair Care Collection",
    itemListOrder: "https://schema.org/ItemListUnordered",
    numberOfItems: products.length,
    itemListElement: products.map((prod, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/product/${prod.slug}`,
      name: prod.name,
      image: toAbsoluteSiteUrl(prod.image),
    })),
  };
  return <StructuredData data={data} />;
}

export function IngredientListSchema() {
  const siteUrl = getCanonicalBaseUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "15 Ayurvedic Herbal Skincare & Hair Care Ingredients Used by Root",
    url: `${siteUrl}/ingredients`,
    numberOfItems: ingredients.length,
    itemListElement: ingredients.map((ing, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: ing.name,
      description: `${ing.purpose} — ${ing.benefit}`,
    })),
  };
  return <StructuredData data={data} />;
}

export function ArticleSchema({
  headline,
  description,
  datePublished = "2026-06-01",
  authorName = COMPANY_DETAILS.legalName,
}: {
  headline: string;
  description: string;
  datePublished?: string;
  authorName?: string;
}) {
  const siteUrl = getCanonicalBaseUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    image: toAbsoluteSiteUrl(ASSETS.collection),
    datePublished,
    dateModified: new Date().toISOString().split("T")[0],
    author: {
      "@type": "Organization",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: COMPANY_DETAILS.legalName,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteSiteUrl(ASSETS.logo),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/about`,
    },
  };
  return <StructuredData data={data} />;
}

export function FAQPageSchema() {
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What makes Root products different?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We make small batches by hand inspired by Ayurveda using 100% pure plant-based and traditionally sourced ingredients. Nothing synthetic. Nothing rushed.",
        },
      },
      {
        "@type": "Question",
        name: "Are your products tested on animals?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Never. All Root — Truly Natural formulations are 100% cruelty-free.",
        },
      },
      {
        "@type": "Question",
        name: "Are they suitable for sensitive skin?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes — every formulation is screened for irritants, strictly pure, and free of synthetic fragrance or harsh chemicals.",
        },
      },
      {
        "@type": "Question",
        name: "How long does shipping take?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "3–5 business days across India. International shipping is available upon custom request.",
        },
      },
    ],
  };
  return <StructuredData data={faqData} />;
}
