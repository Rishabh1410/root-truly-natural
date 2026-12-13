import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { useHomepageCopy } from "@/hooks/useCmsData";

export function Story() {
  const copy = useHomepageCopy();

  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-40">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-20 items-center">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow mb-4 sm:mb-6">{copy.storyEyebrow}</p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-bone leading-[1.04]">
              {copy.storyTitlePrefix}{" "}
              <em className="text-emerald not-italic">{copy.storyTitleAccent}</em>
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal delay={120}>
            <p className="text-bone/75 text-lg leading-[1.8] max-w-xl">
              {copy.storyParagraph1}
            </p>
            <p className="text-bone/55 mt-6 text-lg leading-[1.8] max-w-xl">
              {copy.storyParagraph2}
            </p>
            <Link
              to="/about"
              className="link-underline mt-10 inline-block text-bone text-[11px] tracking-[0.24em] uppercase"
            >
              {copy.storyCta}
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
