import { products, ASSETS } from "@/data/products";
import { COMPANY_DETAILS } from "@/lib/constants";
import { getSiteUrl } from "@/lib/siteConfig";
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
  const siteUrl = getSiteUrl();
  const settings = useContactSettings();
  const media = useHomepageMedia();
  const logoSrc = media.logoUrl || ASSETS.logo;
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    ...(siteUrl ? { "@id": `${siteUrl}/#organization`, url: siteUrl } : {}),
    name: settings.brandName || COMPANY_DETAILS.legalName,
    logo: {
      "@type": "ImageObject",
      url: logoSrc.startsWith("http") || !siteUrl ? logoSrc : `${siteUrl}${logoSrc}`,
      caption: `${settings.brandName || COMPANY_DETAILS.brandName} Logo`,
    },
    ...(settings.instagramUrl ? { sameAs: [settings.instagramUrl] } : {}),
    description:
      "Root crafts pure, gentle and honest natural skincare and hair care in small batches — Glow Drops, Herbal Shampoo, Herbal Hair Oil, and Glow Face Pack.",
    contactPoint: {
      "@type": "ContactPoint",
      email: settings.email || COMPANY_DETAILS.supportEmail,
      contactType: "customer support",
    },
  };
  return <StructuredData data={data} />;
}

export function WebSiteSchema() {
  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    ...(siteUrl ? { "@id": `${siteUrl}/#website`, url: siteUrl } : {}),
    name: COMPANY_DETAILS.legalName,
    description: "Handcrafted truly natural skincare made in small batches. Pure. Gentle. Honest.",
    ...(siteUrl
      ? {
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }
      : {}),
  };
  return <StructuredData data={data} />;
}

export function LocalBusinessSchema() {
  const siteUrl = getSiteUrl();
  const settings = useContactSettings();
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: COMPANY_DETAILS.legalName,
    image: siteUrl ? `${siteUrl}${ASSETS.collection}` : ASSETS.collection,
    ...(siteUrl ? { url: siteUrl } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    email: settings.email || COMPANY_DETAILS.supportEmail,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address || COMPANY_DETAILS.facilityAddress,
      addressLocality: "Pratapgarh",
      addressRegion: "UP",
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

  const siteUrl = getSiteUrl();
  const imageUrl = prod.image.startsWith("http")
    ? prod.image
    : `${siteUrl}${prod.image}`;

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: prod.name,
    image: imageUrl,
    description: prod.short || prod.tagline,
    sku: prod.sku || prod.slug,
    brand: {
      "@type": "Brand",
      name: COMPANY_DETAILS.legalName,
    },
    offers: {
      "@type": "Offer",
      url: siteUrl ? `${siteUrl}/product/${prod.slug}` : `/product/${prod.slug}`,
      priceCurrency: "INR",
      price: prod.price,
      availability:
        prod.stock === undefined || prod.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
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
  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    image: siteUrl ? `${siteUrl}${ASSETS.collection}` : ASSETS.collection,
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
        url: siteUrl ? `${siteUrl}${ASSETS.logo}` : ASSETS.logo,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": siteUrl ? `${siteUrl}/about` : "/about",
    },
  };
  return <StructuredData data={data} />;
}

export function BlogSchema({
  headline,
  description,
  datePublished = "2026-06-01",
  authorName = COMPANY_DETAILS.legalName,
}: {
  headline?: string;
  description?: string;
  datePublished?: string;
  authorName?: string;
} = {}) {
  return (
    <ArticleSchema
      headline={headline || "Root Botanical Notes"}
      description={description || "Notes on Ayurvedic skincare, small-batch care, and botanical craft."}
      datePublished={datePublished}
      authorName={authorName}
    />
  );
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
          text: "We make small batches by hand inspired by Ayurveda using 100% pure plant-based and traditionally sourced ingredients. Nothing synthetic, no artificial fragrance or harsh chemicals.",
        },
      },
      {
        "@type": "Question",
        name: "Are your formulations tested on animals?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Never. All Root Truly Natural skincare formulations are 100% cruelty-free.",
        },
      },
      {
        "@type": "Question",
        name: "Are they suitable for sensitive skin?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes — every formulation is screened for irritants, strictly pure, and free of synthetic fragrances.",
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
