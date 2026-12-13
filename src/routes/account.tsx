import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  }),
  component: AccountLayout,
});

function AccountLayout() {
  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-8 sm:mb-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Account</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl text-bone leading-[1.02]">
            Welcome back.
          </h1>
        </Reveal>
      </header>
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-8 lg:gap-12">
        <aside className="lg:col-span-3 lg:sticky lg:top-28 lg:self-start min-w-0">
          <nav className="flex lg:flex-col gap-5 lg:gap-3 overflow-x-auto no-scrollbar border-b lg:border-b-0 lg:border-l border-hairline pb-3 lg:pb-0 lg:pl-6">
            <Link
              to="/account"
              className="block whitespace-nowrap shrink-0 text-bone/70 hover:text-bone link-underline"
              activeOptions={{ exact: true }}
              activeProps={{ className: "block whitespace-nowrap shrink-0 text-bone link-underline" }}
            >
              Overview
            </Link>
            <Link
              to="/account/orders"
              className="block whitespace-nowrap shrink-0 text-bone/70 hover:text-bone link-underline"
              activeProps={{ className: "block whitespace-nowrap shrink-0 text-bone link-underline" }}
            >
              Orders
            </Link>
            <Link to="/wishlist" className="block whitespace-nowrap shrink-0 text-bone/70 hover:text-bone link-underline">
              Wishlist
            </Link>
            <Link
              to="/policies/privacy"
              className="block whitespace-nowrap shrink-0 text-bone/70 hover:text-bone link-underline"
            >
              Privacy
            </Link>
          </nav>
        </aside>
        <section className="lg:col-span-9 min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
