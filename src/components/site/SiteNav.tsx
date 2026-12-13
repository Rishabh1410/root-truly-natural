import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ASSETS } from "@/data/products";
import { useCart, useWishlist } from "@/store/shop";
import { useAuth } from "@/hooks/useAuth";
import { useHomepageMedia } from "@/hooks/useCmsData";
import { useContactSettings } from "@/hooks/useContactSettings";

const nav = [
  { to: "/shop", label: "Shop" },
  { to: "/collections", label: "Collections" },
  { to: "/ingredients", label: "Ingredients" },
  { to: "/about", label: "About" },
  { to: "/journal", label: "Journal" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const cartCount = useCart((s) => s.items.reduce((a, b) => a + b.qty, 0));
  const wishCount = useWishlist((s) => s.items.length);
  const { user, isAuthenticated } = useAuth();
  const media = useHomepageMedia();
  const settings = useContactSettings();
  const brandTitle = (settings.brandName || "ROOT").toUpperCase();

  const displayCartCount = mounted ? cartCount : 0;
  const displayWishCount = mounted ? wishCount : 0;
  const displaySignedIn = mounted && isAuthenticated;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="relative z-20 bg-ink/90 backdrop-blur-md border-b border-hairline">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 flex items-center justify-between h-16 lg:h-20">
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3 group shrink-0" aria-label={settings.brandName || "Root — Truly Natural"}>
          <img
            src={media.logoUrl || ASSETS.logo}
            alt={settings.brandName || "Root"}
            className="h-10 sm:h-11 w-auto lg:h-12 object-contain"
          />
          <span className="hidden sm:block text-bone/90 tracking-[0.28em] text-[11px] font-medium">
            {brandTitle}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="link-underline text-bone/85 hover:text-bone text-[13px] tracking-[0.16em] uppercase"
              activeProps={{ className: "text-bone" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3.5 sm:gap-5">
          <Link
            to="/search"
            aria-label="Search"
            onClick={() => setOpen(false)}
            className="text-bone/80 hover:text-bone p-1"
          >
            <SearchIcon />
          </Link>
          <Link
            to="/account"
            aria-label={displaySignedIn ? `Account (${user?.email})` : "Account"}
            title={displaySignedIn ? `Signed in as ${user?.email}` : "Account"}
            onClick={() => setOpen(false)}
            className="relative text-bone/80 hover:text-bone p-1"
          >
            <UserIcon />
            {displaySignedIn && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald" />
            )}
          </Link>
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            onClick={() => setOpen(false)}
            className="relative text-bone/80 hover:text-bone p-1"
          >
            <HeartIcon />
            {displayWishCount > 0 && <Badge>{displayWishCount}</Badge>}
          </Link>
          <Link
            to="/cart"
            aria-label="Cart"
            onClick={() => setOpen(false)}
            className="relative text-bone/80 hover:text-bone p-1"
          >
            <BagIcon />
            {displayCartCount > 0 && <Badge>{displayCartCount}</Badge>}
          </Link>
          <button
            type="button"
            className="lg:hidden text-bone/80 hover:text-bone p-2 -mr-2"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <MenuIcon open={open} />
          </button>
        </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed inset-x-0 top-16 bottom-0 z-10 overflow-y-auto overscroll-contain bg-ink border-t border-hairline transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <nav className="flex flex-col px-6 py-7 gap-5 pb-12">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="font-display text-3xl sm:text-4xl text-bone py-1"
            >
              {item.label}
            </Link>
          ))}
          <div className="border-t border-hairline pt-6 mt-2 flex flex-wrap gap-6">
            <Link
              to="/search"
              onClick={() => setOpen(false)}
              className="text-bone/80 hover:text-bone text-xs tracking-[0.2em] uppercase py-1"
            >
              Search
            </Link>
            <Link
              to="/account"
              onClick={() => setOpen(false)}
              className="text-bone/80 hover:text-bone text-xs tracking-[0.2em] uppercase py-1"
            >
              {displaySignedIn ? `Account (${user?.fullName || "Signed in"})` : "Account"}
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setOpen(false)}
              className="text-bone/80 hover:text-bone text-xs tracking-[0.2em] uppercase py-1"
            >
              Wishlist ({displayWishCount})
            </Link>
            <Link
              to="/cart"
              onClick={() => setOpen(false)}
              className="text-bone/80 hover:text-bone text-xs tracking-[0.2em] uppercase py-1"
            >
              Bag ({displayCartCount})
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-emerald text-bone text-[10px] flex items-center justify-center">
      {children}
    </span>
  );
}

const stroke = { stroke: "currentColor", strokeWidth: 1.2, fill: "none" };

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}>
      <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </svg>
  );
}
function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}>
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6 6 18" />
        </>
      ) : (
        <>
          <path d="M4 8h16" />
          <path d="M4 16h16" />
        </>
      )}
    </svg>
  );
}
