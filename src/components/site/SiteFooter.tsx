import { Link } from "@tanstack/react-router";
import { ASSETS } from "@/data/products";
import { useContactSettings } from "@/hooks/useContactSettings";
import { useHomepageMedia } from "@/hooks/useCmsData";

export function SiteFooter() {
  const settings = useContactSettings();
  const media = useHomepageMedia();
  const brandName = settings.brandName || "Root";

  return (
    <footer className="bg-ink border-t border-hairline mt-16 sm:mt-32">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 py-14 sm:py-20">
        <div className="grid grid-cols-2 gap-10 lg:gap-14 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <img
              src={media.logoUrl || ASSETS.logo}
              alt={brandName}
              className="h-16 w-auto mb-6 object-contain"
            />
            <p className="font-display text-2xl text-bone leading-snug max-w-sm">
              {settings.tagline || (
                <>
                  Pure. Gentle. Honest.
                  <br />
                  <span className="text-bone/55">Truly Natural.</span>
                </>
              )}
            </p>
            <p className="eyebrow mt-8">{settings.address}</p>
          </div>

          <FooterCol
            title="Shop"
            links={[
              { to: "/shop", label: "All Products" },
              { to: "/collections", label: "Collections" },
              { to: "/product/glow-drops", label: "Glow Drops" },
              { to: "/product/glow-face-pack", label: "Glow Face Pack" },
              { to: "/product/herbal-shampoo", label: "Herbal Shampoo" },
              { to: "/product/herbal-hair-oil", label: "Herbal Hair Oil" },
            ]}
          />
          <FooterCol
            title="The Brand"
            links={[
              { to: "/about", label: "Our Story" },
              { to: "/ingredients", label: "Ingredients" },
              { to: "/journal", label: "Journal" },
              { to: "/contact", label: "Contact" },
            ]}
          />
          <FooterCol
            title="Help"
            links={[
              { to: "/faq", label: "FAQ" },
              { to: "/policies/return", label: "Returns" },
              { to: "/policies/refund", label: "Refunds" },
              { to: "/policies/product-care", label: "Product Care" },
              { to: "/policies/shelf-life", label: "Shelf Life" },
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              { to: "/policies/privacy", label: "Privacy" },
              { to: "/policies/terms", label: "Terms" },
              { to: "/policies/disclaimer", label: "Disclaimer" },
            ]}
          />
        </div>

        <div className="hairline my-14" />

        <div className="flex flex-col md:flex-row gap-4 sm:gap-6 items-start md:items-center justify-between text-xs text-bone/50">
          <p>© {new Date().getFullYear()} {brandName} — Truly Natural. All rights reserved.</p>
          <div className="flex flex-wrap gap-4 sm:gap-6">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              Instagram
            </a>
            <a href={`mailto:${settings.email}`} className="link-underline break-all">
              {settings.email}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div className="lg:col-span-2">
      <p className="eyebrow mb-5">{title}</p>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-bone/75 text-sm hover:text-bone link-underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
