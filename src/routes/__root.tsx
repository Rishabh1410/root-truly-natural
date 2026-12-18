import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import { showToast } from "@/lib/toast";

import appCss from "../styles.css?url";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SaleBanner } from "@/components/site/SaleBanner";
import { LinkButton } from "@/components/site/Button";
import { useCartSync } from "@/hooks/useCartSync";
import { useWishlistSync } from "@/hooks/useWishlistSync";
import { adminService } from "@/services/adminService";

function NotFoundComponent() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 pt-32 pb-24">
      <div className="text-center max-w-lg">
        <p className="eyebrow mb-6">404 — Not Found</p>
        <h1 className="font-display text-6xl md:text-7xl text-bone leading-[1.05] mb-6">
          This page has wandered off the path.
        </h1>
        <p className="text-bone/65 mb-10">
          The page you are looking for is no longer here. Return to the beginning, or explore the
          collection.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <LinkButton to="/" variant="filled">
            Return Home
          </LinkButton>
          <LinkButton to="/shop" variant="ghost">
            Shop the Collection
          </LinkButton>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-6">
      <div className="max-w-md text-center">
        <p className="eyebrow mb-6">Something went wrong</p>
        <h1 className="font-display text-4xl text-bone mb-4">A small pause.</h1>
        <p className="text-bone/65 mb-8">
          Please try again — it usually resolves on a second attempt.
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="inline-flex items-center justify-center gap-3 px-8 py-4 text-[11px] tracking-[0.24em] uppercase border border-bone/40 text-bone hover:bg-bone/5 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Root — Truly Natural | 100% Pure Herbal Skincare & Ayurvedic Hair Care India" },
      {
        name: "description",
        content:
          "100% pure herbal skincare and Ayurvedic hair care handmade in small batches in India. Shop Saffron Glow Drops, Herbal Hair Oil, Herbal Shampoo & Glow Face Pack at trulyroot.com.",
      },
      {
        name: "keywords",
        content:
          "herbal skincare, herbal skincare India, ayurvedic skincare, natural skincare India, pure plant-based skincare, small batch herbal skincare, herbal hair oil, herbal shampoo, glow drops, saffron face oil, multani mitti glow face pack, chandan face pack, chemical free skincare, cruelty free skincare, Root Truly Natural, trulyroot",
      },
      { name: "author", content: "Root — Truly Natural" },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "theme-color", content: "#0B0B0B" },
      { property: "og:site_name", content: "Root — Truly Natural" },
      { property: "og:locale", content: "en_IN" },
      {
        property: "og:title",
        content: "Root — Truly Natural | Herbal Skincare & Ayurvedic Hair Care",
      },
      {
        property: "og:description",
        content:
          "100% pure, plant-based herbal skincare and Ayurvedic hair care handmade in small batches in India.",
      },
      { property: "og:image", content: "https://trulyroot.com/assets/root-collection.jpg" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@trulyroot" },
    ],
    links: [
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon.png" },
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      { rel: "shortcut icon", href: "/favicon.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=Inter+Tight:wght@300;400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useCartSync();
  useWishlistSync();
  useEffect(() => {
    adminService.syncFromSupabase();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const errDesc = params.get("error_description") || params.get("error");
      if (errDesc) {
        showToast.error("Sign-In Notice", errDesc);
        window.history.replaceState(null, "", window.location.pathname);
      }

      let lastVisibleSync = Date.now();
      const handleVisibility = () => {
        if (
          document.visibilityState === "visible" &&
          !window.location.pathname.startsWith("/account") &&
          Date.now() - lastVisibleSync > 5000
        ) {
          lastVisibleSync = Date.now();
          adminService.syncFromSupabase();
        }
      };
      document.addEventListener("visibilitychange", handleVisibility);
      return () => document.removeEventListener("visibilitychange", handleVisibility);
    }
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <SiteNav />
      <main className="min-h-screen overflow-x-clip pt-16 lg:pt-20">
        <SaleBanner />
        <Outlet />
      </main>
      <SiteFooter />
      <Toaster theme="dark" position="bottom-right" richColors />
    </QueryClientProvider>
  );
}
