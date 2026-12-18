import { useState, useEffect } from "react";
import { adminService, DEFAULT_HOMEPAGE_COPY } from "@/services/adminService";
import { HomepageCopy } from "@/types";
import { showToast } from "@/lib/toast";
import { Save, RotateCcw, FileText, Sparkles } from "lucide-react";

/** Editor for all written text blocks across the storefront Homepage, synced live via Supabase. */
export function HomepageCopyEditor() {
  const [copy, setCopy] = useState<HomepageCopy>(adminService.getHomepageCopy());

  useEffect(() => {
    setCopy(adminService.getHomepageCopy());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: HomepageCopy = {
      ...copy,
      marqueeItems: copy.marqueeItems.map((s) => s.trim()).filter(Boolean),
    };
    if (cleaned.marqueeItems.length === 0) {
      cleaned.marqueeItems = DEFAULT_HOMEPAGE_COPY.marqueeItems;
    }
    adminService.saveHomepageCopy(cleaned);
    setCopy(cleaned);
    showToast.success(
      "Homepage Copy Saved",
      "All storefront written texts updated live via Supabase (no redeploy needed).",
    );
  };

  const handleReset = () => {
    if (!window.confirm("Reset all homepage written texts back to the original editorial defaults?")) {
      return;
    }
    const reset = adminService.resetHomepageCopy();
    setCopy(reset);
    showToast.info("Defaults Restored", "Homepage copy reverted to default Root editorial text.");
  };

  const updatePillar = (
    idx: number,
    field: "number" | "title" | "description",
    value: string,
  ) => {
    const next = [...copy.whyRootPillars];
    next[idx] = { ...next[idx], [field]: value };
    setCopy({ ...copy, whyRootPillars: next });
  };

  const updateStep = (
    idx: number,
    field: "numeral" | "title" | "description",
    value: string,
  ) => {
    const next = [...copy.howToUseSteps];
    next[idx] = { ...next[idx], [field]: value };
    setCopy({ ...copy, howToUseSteps: next });
  };

  const updateSustainabilityItem = (
    idx: number,
    field: "title" | "description",
    value: string,
  ) => {
    const next = [...copy.sustainabilityItems];
    next[idx] = { ...next[idx], [field]: value };
    setCopy({ ...copy, sustainabilityItems: next });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in">
      {/* Header & Top Action Bar */}
      <div className="bg-charcoal/40 border border-hairline p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl text-bone flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald" />
            Homepage Written Copy Editor
          </h2>
          <p className="text-xs text-bone/60">
            Edit headlines, descriptions, buttons, steps, and marquee phrases shown on your live
            homepage. Changes sync straight to Supabase cleanly with zero redeploy.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 border border-hairline hover:border-bone/40 text-bone/75 hover:text-bone text-[10px] tracking-widest uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald hover:bg-forest text-bone text-[10px] tracking-widest uppercase font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save All Copy
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 1. Hero & Marquee */}
        <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
          <p className="eyebrow text-emerald flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Hero Banner & Marquee Ribbon
          </p>
          <Field
            label="Hero Eyebrow"
            value={copy.heroEyebrow}
            onChange={(v) => setCopy({ ...copy, heroEyebrow: v })}
          />
          <div className="grid grid-cols-3 gap-3">
            <Field
              label="Headline Line 1"
              value={copy.heroTitleLine1}
              onChange={(v) => setCopy({ ...copy, heroTitleLine1: v })}
            />
            <Field
              label="Headline Line 2"
              value={copy.heroTitleLine2}
              onChange={(v) => setCopy({ ...copy, heroTitleLine2: v })}
            />
            <Field
              label="Accent Line (Green)"
              value={copy.heroTitleAccent}
              onChange={(v) => setCopy({ ...copy, heroTitleAccent: v })}
            />
          </div>
          <FieldArea
            label="Hero Subtitle Paragraph"
            rows={3}
            value={copy.heroSubtitle}
            onChange={(v) => setCopy({ ...copy, heroSubtitle: v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Primary Button Text"
              value={copy.heroPrimaryCta}
              onChange={(v) => setCopy({ ...copy, heroPrimaryCta: v })}
            />
            <Field
              label="Secondary Link Text"
              value={copy.heroSecondaryCta}
              onChange={(v) => setCopy({ ...copy, heroSecondaryCta: v })}
            />
          </div>
          <Field
            label="Scrolling Marquee Phrases (comma-separated)"
            value={copy.marqueeItems.join(", ")}
            onChange={(v) =>
              setCopy({
                ...copy,
                marqueeItems: v.split(",").map((item) => item.trimStart()),
              })
            }
          />
        </div>

        {/* 2. Brand Story */}
        <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
          <p className="eyebrow text-emerald">Brand Story Section</p>
          <Field
            label="Section Eyebrow"
            value={copy.storyEyebrow}
            onChange={(v) => setCopy({ ...copy, storyEyebrow: v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Heading Prefix"
              value={copy.storyTitlePrefix}
              onChange={(v) => setCopy({ ...copy, storyTitlePrefix: v })}
            />
            <Field
              label="Heading Accent (Green)"
              value={copy.storyTitleAccent}
              onChange={(v) => setCopy({ ...copy, storyTitleAccent: v })}
            />
          </div>
          <FieldArea
            label="Story Paragraph 1"
            rows={3}
            value={copy.storyParagraph1}
            onChange={(v) => setCopy({ ...copy, storyParagraph1: v })}
          />
          <FieldArea
            label="Story Paragraph 2"
            rows={2}
            value={copy.storyParagraph2}
            onChange={(v) => setCopy({ ...copy, storyParagraph2: v })}
          />
          <Field
            label="Story CTA Link Text"
            value={copy.storyCta}
            onChange={(v) => setCopy({ ...copy, storyCta: v })}
          />
        </div>

        {/* 3. Featured Collection & Ingredients */}
        <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
          <p className="eyebrow text-emerald">Collection & Ingredients Headings</p>
          <div className="grid grid-cols-3 gap-3">
            <Field
              label="Featured Eyebrow"
              value={copy.featuredEyebrow}
              onChange={(v) => setCopy({ ...copy, featuredEyebrow: v })}
            />
            <Field
              label="Featured Heading"
              value={copy.featuredTitle}
              onChange={(v) => setCopy({ ...copy, featuredTitle: v })}
            />
            <Field
              label="Featured CTA"
              value={copy.featuredCta}
              onChange={(v) => setCopy({ ...copy, featuredCta: v })}
            />
          </div>
          <div className="border-t border-hairline pt-4 space-y-3">
            <Field
              label="Ingredients Eyebrow"
              value={copy.ingredientsEyebrow}
              onChange={(v) => setCopy({ ...copy, ingredientsEyebrow: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Ingredients Line 1"
                value={copy.ingredientsTitleLine1}
                onChange={(v) => setCopy({ ...copy, ingredientsTitleLine1: v })}
              />
              <Field
                label="Ingredients Accent (Green)"
                value={copy.ingredientsTitleAccent}
                onChange={(v) => setCopy({ ...copy, ingredientsTitleAccent: v })}
              />
            </div>
            <FieldArea
              label="Ingredients Subtitle"
              rows={2}
              value={copy.ingredientsSubtitle}
              onChange={(v) => setCopy({ ...copy, ingredientsSubtitle: v })}
            />
          </div>
        </div>

        {/* 4. Film, Testimonials, Instagram & Newsletter */}
        <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
          <p className="eyebrow text-emerald">Film, Reviews, Instagram & Queries</p>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Film Eyebrow"
              value={copy.filmEyebrow}
              onChange={(v) => setCopy({ ...copy, filmEyebrow: v })}
            />
            <Field
              label="Film Heading"
              value={copy.filmTitle}
              onChange={(v) => setCopy({ ...copy, filmTitle: v })}
            />
          </div>
          <FieldArea
            label="Film Subtitle"
            rows={2}
            value={copy.filmSubtitle}
            onChange={(v) => setCopy({ ...copy, filmSubtitle: v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Film CTA Text"
              value={copy.filmCta}
              onChange={(v) => setCopy({ ...copy, filmCta: v })}
            />
            <Field
              label="Testimonials Eyebrow"
              value={copy.testimonialsEyebrow}
              onChange={(v) => setCopy({ ...copy, testimonialsEyebrow: v })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-hairline">
            <Field
              label="Instagram Section Title"
              value={copy.instagramTitle}
              onChange={(v) => setCopy({ ...copy, instagramTitle: v })}
            />
            <Field
              label="Instagram CTA Text"
              value={copy.instagramCta}
              onChange={(v) => setCopy({ ...copy, instagramCta: v })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-hairline">
            <Field
              label="Newsletter Eyebrow"
              value={copy.newsletterEyebrow}
              onChange={(v) => setCopy({ ...copy, newsletterEyebrow: v })}
            />
            <Field
              label="Headline Line 1"
              value={copy.newsletterTitleLine1}
              onChange={(v) => setCopy({ ...copy, newsletterTitleLine1: v })}
            />
            <Field
              label="Accent (Green)"
              value={copy.newsletterTitleAccent}
              onChange={(v) => setCopy({ ...copy, newsletterTitleAccent: v })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Input Placeholder"
              value={copy.newsletterPlaceholder}
              onChange={(v) => setCopy({ ...copy, newsletterPlaceholder: v })}
            />
            <Field
              label="Subscribe Button Text"
              value={copy.newsletterButton}
              onChange={(v) => setCopy({ ...copy, newsletterButton: v })}
            />
          </div>
        </div>
      </div>

      {/* 5. Why Root Promises (6 Cards) */}
      <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <Field
            label="Why Root Eyebrow"
            value={copy.whyRootEyebrow}
            onChange={(v) => setCopy({ ...copy, whyRootEyebrow: v })}
          />
          <Field
            label="Why Root Heading"
            value={copy.whyRootTitle}
            onChange={(v) => setCopy({ ...copy, whyRootTitle: v })}
          />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {copy.whyRootPillars.map((pillar, idx) => (
            <div key={idx} className="border border-hairline bg-ink/50 p-4 space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                <Field
                  label="Index"
                  value={pillar.number}
                  onChange={(v) => updatePillar(idx, "number", v)}
                />
                <div className="col-span-2">
                  <Field
                    label={`Promise ${idx + 1} Title`}
                    value={pillar.title}
                    onChange={(v) => updatePillar(idx, "title", v)}
                  />
                </div>
              </div>
              <FieldArea
                label="Description"
                rows={2}
                value={pillar.description}
                onChange={(v) => updatePillar(idx, "description", v)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 6. How To Use Steps & Sustainability */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="How To Use Eyebrow"
              value={copy.howToUseEyebrow}
              onChange={(v) => setCopy({ ...copy, howToUseEyebrow: v })}
            />
            <Field
              label="How To Use Heading"
              value={copy.howToUseTitle}
              onChange={(v) => setCopy({ ...copy, howToUseTitle: v })}
            />
          </div>
          <div className="space-y-3">
            {copy.howToUseSteps.map((step, idx) => (
              <div key={idx} className="border border-hairline bg-ink/50 p-3.5 space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  <Field
                    label="Numeral"
                    value={step.numeral}
                    onChange={(v) => updateStep(idx, "numeral", v)}
                  />
                  <div className="col-span-3">
                    <Field
                      label={`Step ${idx + 1} Title`}
                      value={step.title}
                      onChange={(v) => updateStep(idx, "title", v)}
                    />
                  </div>
                </div>
                <Field
                  label="Instruction"
                  value={step.description}
                  onChange={(v) => updateStep(idx, "description", v)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-charcoal/40 border border-hairline p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Sustainability Eyebrow"
              value={copy.sustainabilityEyebrow}
              onChange={(v) => setCopy({ ...copy, sustainabilityEyebrow: v })}
            />
            <Field
              label="Sustainability Heading"
              value={copy.sustainabilityTitle}
              onChange={(v) => setCopy({ ...copy, sustainabilityTitle: v })}
            />
          </div>
          <div className="space-y-3">
            {copy.sustainabilityItems.map((item, idx) => (
              <div key={idx} className="border border-hairline bg-ink/50 p-3.5 space-y-2">
                <Field
                  label={`Commitment ${idx + 1} Title`}
                  value={item.title}
                  onChange={(v) => updateSustainabilityItem(idx, "title", v)}
                />
                <Field
                  label="Description"
                  value={item.description}
                  onChange={(v) => updateSustainabilityItem(idx, "description", v)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Save Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-3 bg-emerald hover:bg-forest text-bone text-[11px] tracking-widest uppercase font-semibold flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" /> Save All Written Copy
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-wider text-bone/55 mb-1">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-ink border border-hairline text-bone text-xs focus:border-emerald focus:outline-none"
      />
    </label>
  );
}

function FieldArea({
  label,
  value,
  rows = 2,
  onChange,
}: {
  label: string;
  value: string;
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-wider text-bone/55 mb-1">{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-ink border border-hairline text-bone text-xs focus:border-emerald focus:outline-none"
      />
    </label>
  );
}
