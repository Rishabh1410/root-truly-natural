import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { useContactSettings } from "@/hooks/useContactSettings";
import { useHomepageCopy } from "@/hooks/useCmsData";

export function Newsletter() {
  const copy = useHomepageCopy();
  const contact = useContactSettings();

  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">{copy.newsletterEyebrow}</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04]">
            {copy.newsletterTitleLine1}
            <br />
            <em className="text-emerald not-italic">{copy.newsletterTitleAccent}</em>
          </h2>
        </Reveal>
        <Reveal delay={200}>
          <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center bg-bone text-ink px-8 py-4 text-[11px] font-medium tracking-[0.22em] uppercase hover:bg-emerald hover:text-bone transition-colors"
            >
              {copy.newsletterButton || "Contact us →"}
            </Link>
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center justify-center border border-bone/25 text-bone px-7 py-4 text-[11px] font-medium tracking-[0.22em] uppercase hover:border-emerald hover:text-emerald transition-colors"
              >
                {contact.email}
              </a>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
