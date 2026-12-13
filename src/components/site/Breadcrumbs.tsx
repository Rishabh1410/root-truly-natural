import { Link } from "@tanstack/react-router";
import { getSiteUrl } from "@/lib/siteConfig";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  dark?: boolean;
}

export function Breadcrumbs({ items = [], className = "", dark = false }: BreadcrumbsProps) {
  const baseUrl = getSiteUrl();
  const safeItems = Array.isArray(items) ? items : [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: safeItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item?.label || "",
      ...(item?.to ? { item: baseUrl ? `${baseUrl}${item.to}` : item.to } : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] tracking-[0.2em] uppercase select-none ${
          dark ? "text-bone/40" : "text-ink/40"
        } ${className}`}
      >
        <Link
          to="/"
          className={`transition-colors duration-300 ${
            dark ? "hover:text-bone text-bone/50" : "hover:text-ink text-ink/50"
          }`}
        >
          Home
        </Link>
        {safeItems.map((item, idx) => (
          <span key={`${item.label}-${idx}`} className="flex items-center space-x-2">
            <span>/</span>
            {item.to ? (
              <Link
                to={item.to}
                className={`transition-colors duration-300 ${
                  dark ? "hover:text-bone text-bone/50" : "hover:text-ink text-ink/50"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span className={dark ? "text-bone" : "text-ink"}>{item.label}</span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
