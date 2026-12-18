import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout, H2, P } from "@/components/site/PolicyLayout";
import { useContactSettings } from "@/hooks/useContactSettings";

export const Route = createFileRoute("/policies/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Root" },
      { name: "description", content: "How Root collects, uses and protects your information." },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const settings = useContactSettings();
  return (
    <PolicyLayout title="Privacy Policy" updated="June 2026">
      <P>
        This page is maintained by Root — Truly Natural to answer common questions about how we
        handle your information.
      </P>
      <H2>What we collect</H2>
      <P>
        Information you give us when placing an order, contacting us or subscribing to our
        newsletter — your name, email, shipping address and order details.
      </P>
      <H2>How we use it</H2>
      <P>
        To fulfil orders, respond to your messages and — only with your consent — send you
        occasional letters about new arrivals and formulations.
      </P>
      <H2>How we protect it</H2>
      <P>
        We do not sell or rent your information. We share it only with the partners required to
        deliver your order, and only the minimum needed to do so.
      </P>
      <H2>Your rights</H2>
      <P>
        Write to {settings.email} to request a copy of the information we hold about you, or to ask
        us to delete it.
      </P>
    </PolicyLayout>
  );
}
