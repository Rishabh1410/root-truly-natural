# Root — Truly Natural

Official e-commerce storefront and administrative suite for **Root — Truly Natural** (*Pure. Gentle. Honest.*), live at **[trulyroot.com](https://trulyroot.com)**.

Built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, **Nitro**, **Supabase**, and **Cloudflare Workers**.

---

## Features

- **Storefront & Catalog**: Server-side rendered routes for home, `/shop` (dynamic category/collection filters, search, sorting, pagination), `/product/$slug` (variant selector, stock tracking, reviews), `/collections`, `/ingredients`, `/faq`, `/journal`, `/about`, and `/contact`.
- **First-Party Google OAuth (`trulyroot.com`)**: Server-side OAuth (`/api/auth/google/start` & `/api/auth/google/callback`) with HMAC-signed `HttpOnly` state/nonce cookies and Supabase `id_token` exchange — keeping consent, branding, and callbacks on `trulyroot.com`.
- **Authenticated Checkout & WhatsApp Order Flow**:
  - Guest carts persist in `localStorage` and merge into Supabase (`profiles.cart`) on sign-in.
  - Checkout requires Google Sign-In and automatically binds the verified account email.
  - Flexible order-level & shipping/quantity coupons (`FREEDEL`, percentage, or flat discounts) and configurable delivery/express shipping rules.
  - WhatsApp payment coordination with admin payment confirmation gating before courier tracking links and printable GST-free invoices unlock.
- **Order Email Notifications**: Server route (`/api/order-email-alert`) dispatching formatted HTML order notifications and customer bills via Google Apps Script, Resend, or Brevo.
- **Admin Control Center (`/account`)**: Role-gated management for inventory & multi-image/variant uploads (`root-media` storage), order status/tracking URLs, shipping rates, coupons, homepage media/text CMS, sales analytics, and contact settings.
- **SEO**: JSON-LD structured data (`Organization`, `WebSite`, `Product`, `LocalBusiness`, `Breadcrumbs`), `robots.txt`, and `sitemap.xml`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework & SSR | [TanStack Start](https://tanstack.com/start) (`@tanstack/react-router`, `@tanstack/react-query`) |
| UI & Styling | React 19, Tailwind CSS v4, Radix UI, Lucide Icons |
| State Management | Zustand (`cart`, `wishlist`, `recently viewed`) |
| Server / Edge Runtime | Nitro (`cloudflare-module`) on **Cloudflare Workers** |
| Database, Auth & Storage | **Supabase** (PostgreSQL + RLS, Auth, Storage) |
| Testing | Vitest + JSDOM |

---

## Project Structure

```text
src/
├── components/
│   ├── account/        # Profile and saved address management
│   ├── admin/          # Inventory, orders, coupons, CMS, analytics dashboard
│   ├── auth/           # Google OAuth sign-in components
│   ├── checkout/       # Order confirmation & invoice views
│   ├── home/           # Editorial homepage sections
│   ├── orders/         # Shared invoice layout
│   └── site/           # Navigation, footer, product cards, JSON-LD SEO schema
├── data/               # Static botanical product defaults & testimonials
├── hooks/              # Auth, cart/wishlist sync, CMS & contact settings hooks
├── lib/                # Supabase client, Google OAuth, coupons, email/security helpers
├── repositories/       # Data access layer (auth, orders, products)
├── routes/             # TanStack file-based pages & SSR /api/* routes
├── services/           # Business & admin orchestration layer
└── test/               # Unit and integration tests
supabase/
└── migrations/         # PostgreSQL schema & RLS migrations
```

---

## Environment Variables

Copy [`.env.example`](.env.example) to `.env` for local development. In production on **Cloudflare Workers**, store sensitive keys as encrypted **Secrets**:

```env
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"

SUPABASE_URL="https://your-supabase-project.supabase.co"
SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY=""

APP_URL="https://trulyroot.com"

ORDER_NOTIFICATION_EMAIL="root.truly@gmail.com"
ORDER_EMAIL_WEBHOOK_URL="https://script.google.com/macros/s/your-deployment-id/exec"
ORDER_EMAIL_WEBHOOK_SECRET="root-mailer-2026"

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

---

## Local Development

```bash
# Install dependencies (Bun or npm)
bun install

# Start development server (http://localhost:8080)
bun run dev

# Run type-checking & test suite
bunx tsc --noEmit
bun run test

# Production build (outputs Cloudflare Worker bundle to .output/)
bun run build
```

---

## Deployment (Cloudflare Workers)

1. Push commits to `main` — Cloudflare Workers Builds runs `npm run build` followed by `npx wrangler deploy`.
2. Ensure runtime environment variables (`SUPABASE_*`, `GOOGLE_*`, `ORDER_EMAIL_*`, `APP_URL`) are saved as encrypted **Secrets** in Cloudflare Worker Settings so automated `wrangler deploy` runs preserve them.
3. Apply any new SQL files in [`supabase/migrations/`](supabase/migrations/) via the Supabase SQL Editor.

---

## Headquarters

**The Root Headquarter**  
Katra Gulab Singh, Pratapgarh, UP, India — 230402  
Support: `root.truly@gmail.com` · Website: [https://trulyroot.com](https://trulyroot.com)
