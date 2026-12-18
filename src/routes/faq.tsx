import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { FAQPageSchema } from "@/components/site/StructuredData";
import { useContactSettings } from "@/hooks/useContactSettings";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — Root · Truly Natural" },
      {
        name: "description",
        content:
          "Answers to common questions about ingredients, shipping, returns, and product care.",
      },
      { property: "og:title", content: "Root FAQ — Truly Natural" },
      {
        property: "og:description",
        content: "Answers to common questions about ingredients, shipping, returns, and care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Root FAQ — Truly Natural" },
      {
        name: "twitter:description",
        content: "Answers to common questions about ingredients, shipping, returns, and care.",
      },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/faq" }],
  }),
  component: FAQ,
});

function getSections(contactEmail: string) {
  return [
    {
      h: "Products",
      items: [
        [
          "What makes Root different?",
          "We make small batches by hand inspired by Ayurveda using 100% pure plant-based and traditionally sourced ingredients. Nothing synthetic. Nothing rushed.",
        ],
        ["Are your products tested on animals?", "Never."],
        [
          "Are they suitable for sensitive skin?",
          "Yes — every formulation is screened for irritants and free of synthetic fragrance.",
        ],
        [
          "Do you use preservatives?",
          "We use only natural preservation methods, which is why batches are small and shelf life is honest.",
        ],
      ],
    },
    {
      h: "Orders & Shipping",
      items: [
        [
          "How long does shipping take?",
          "3–5 business days across India. International shipping is available on request.",
        ],
        ["Do you ship internationally?", `Yes, on request. Please email ${contactEmail}.`],
        [
          "How are products packaged?",
          "Glass and amber bottles, kraft paper, recyclable filler. No plastic.",
        ],
      ],
    },
    {
      h: "Returns",
      items: [
        [
          "Can I return a product?",
          "Unopened products can be returned within 7 days. Read our full return policy.",
        ],
        [
          "What if my order arrives damaged?",
          "Email us within 48 hours with a photo and we will make it right.",
        ],
      ],
    },
  ];
}

function FAQ() {
  const settings = useContactSettings();
  const sections = getSections(settings.email);
  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <FAQPageSchema />
      <header className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-12 sm:mb-20">
        <Breadcrumbs items={[{ label: "FAQ" }]} dark className="mb-6 sm:mb-8" />
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Help</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-9xl text-bone leading-[1.02] sm:leading-[0.98] max-w-5xl">
            Quietly answered.
          </h1>
        </Reveal>
      </header>
      <div className="mx-auto max-w-[1100px] px-6 lg:px-12 space-y-20">
        {sections.map((s) => (
          <Reveal key={s.h}>
            <section>
              <p className="eyebrow mb-8 text-emerald">{s.h}</p>
              <div className="divide-y divide-hairline border-y border-hairline">
                {s.items.map(([q, a]) => (
                  <details key={q} className="group py-6">
                    <summary className="flex justify-between items-center cursor-pointer list-none">
                      <span className="font-display text-2xl md:text-3xl text-bone pr-6">{q}</span>
                      <span className="text-emerald text-2xl transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-4 text-bone/65 leading-[1.8] max-w-2xl">{a}</p>
                  </details>
                ))}
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
