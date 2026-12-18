import { useState, useEffect } from "react";
import { HomepageSectionVisibility } from "@/types";
import { adminService } from "@/services/adminService";
import { showToast } from "@/lib/toast";
import {
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  ShoppingBag,
  Leaf,
  ListOrdered,
  Film,
  Video,
  MessageSquare,
  Instagram,
  Mail,
  BookOpen,
  MoveHorizontal,
  Globe,
  Search,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

interface SectionMeta {
  key: keyof HomepageSectionVisibility;
  number: string;
  title: string;
  tagline: string;
  placement: string;
  description: string;
  mediaType: string;
  icon: typeof Sparkles;
}

const SECTION_DEFINITIONS: SectionMeta[] = [
  {
    key: "hero",
    number: "01",
    title: "Hero Banner & Introduction",
    tagline: "Pure. Gentle. Honest.",
    placement: "Top Fold (Screen Entrance)",
    description:
      "Primary brand headline, call-to-action buttons ('Shop the Collection', 'Discover our story'), and full-screen editorial image or looping video.",
    mediaType: "Dynamic Image / Looping Video",
    icon: Sparkles,
  },
  {
    key: "marquee",
    number: "02",
    title: "Brand Trust Marquee",
    tagline: "Handcrafted ✦ Small Batch ✦ Cruelty Free",
    placement: "Under Hero",
    description:
      "Infinite continuous moving ribbon displaying core artisanal credentials and botanical guarantees.",
    mediaType: "Sliding Typography Banner",
    icon: MoveHorizontal,
  },
  {
    key: "story",
    number: "03",
    title: "Brand Story & Heritage",
    tagline: "Skincare should return to its roots",
    placement: "Upper Page",
    description:
      "Heritage manifesto detailing traditional sun-warmed oils, hand-sifted clay, and link to full story.",
    mediaType: "Editorial Narrative",
    icon: BookOpen,
  },
  {
    key: "featured",
    number: "04",
    title: "Featured Collection Showcase",
    tagline: "Made just for you",
    placement: "Upper Page",
    description:
      "High-definition product formulation cards (Saffron Glow Drops, Glow Face Pack, Herbal Shampoo) with pricing, hover alternate views, and shop links.",
    mediaType: "Product Photography Cards",
    icon: ShoppingBag,
  },
  {
    key: "ingredients",
    number: "05",
    title: "Ingredient Philosophy",
    tagline: "Gentle on skin. Effective on cause.",
    placement: "Mid Page",
    description:
      "Horizontal scroll card gallery showcasing raw botanical sources: Kashmiri Saffron, Multani Mitti, Sweet Almond Oil, and Hibiscus.",
    mediaType: "Interactive Card Deck",
    icon: Leaf,
  },
  {
    key: "whyRoot",
    number: "06",
    title: "Why Root (Six Promises)",
    tagline: "Our promises.",
    placement: "Mid Page",
    description:
      "Interactive 6-pillar grid detailing Cruelty Free, 100% Pure Ingredients, Plant-Based, All Skin Types, Handmade, and No Harsh Chemicals guarantees.",
    mediaType: "Interactive Bento Grid",
    icon: CheckCircle2,
  },
  {
    key: "howToUse",
    number: "07",
    title: "How To Use Steps",
    tagline: "A slow, simple routine.",
    placement: "Mid Page",
    description: "4-step sequential skincare routine: Cleanse, Prepare, Treat, Nourish & Wash.",
    mediaType: "Step-by-Step Guide",
    icon: ListOrdered,
  },
  {
    key: "film",
    number: "08",
    title: "Cinematic Feature Film Reel",
    tagline: "Made slowly, with care.",
    placement: "Lower Mid Page",
    description:
      "16:9 full-width slow-motion video player capturing oil viscosity, natural studio light, and application with sound toggle.",
    mediaType: "Cinematic Video Player",
    icon: Film,
  },
  {
    key: "videos",
    number: "09",
    title: "Craft Films Library",
    tagline: "Behind-the-scenes infusions",
    placement: "Lower Mid Page",
    description:
      "3-column video cards highlighting infusing saffron seeds and marble stone-grinding, with full-screen theater video modal.",
    mediaType: "Video Card Grid & Modal",
    icon: Video,
  },
  {
    key: "testimonials",
    number: "10",
    title: "Customer Testimonials",
    tagline: "Real Words",
    placement: "Lower Page",
    description:
      "Curated customer reviews with animated quotes, customer name, city attributions, and navigation indicators.",
    mediaType: "Animated Quote Carousel",
    icon: MessageSquare,
  },
  {
    key: "sustainability",
    number: "11",
    title: "Sustainability & Ethics",
    tagline: "Made with intention.",
    placement: "Lower Page",
    description:
      "Portrait packaging photography detailing reusable glass bottles, hand-mixed formulations, and nature-first sourcing.",
    mediaType: "Editorial Packaging Visual",
    icon: Globe,
  },
  {
    key: "instagram",
    number: "12",
    title: "Brand Instagram Feed",
    tagline: "@trulyroot / From our craft",
    placement: "Near Bottom",
    description:
      "6-tile square studio photography gallery linking directly to Instagram social media community.",
    mediaType: "6-Tile Photo Matrix",
    icon: Instagram,
  },
  {
    key: "newsletter",
    number: "13",
    title: "Talk to us / Contact Queries",
    tagline: "Send your queries here.",
    placement: "Bottom (Above Footer)",
    description:
      "Direct contact link and support email section at the bottom of the homepage.",
    mediaType: "Contact CTA",
    icon: Mail,
  },
];

export function SectionVisibilityManager() {
  const [visibility, setVisibility] = useState<HomepageSectionVisibility>(() =>
    adminService.getSectionVisibility(),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [filterState, setFilterState] = useState<"all" | "live" | "hidden">("all");

  const loadVisibility = () => {
    setVisibility(adminService.getSectionVisibility());
  };

  useEffect(() => {
    loadVisibility();
    const handleSync = () => loadVisibility();
    window.addEventListener("root-visibility-change", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("root-visibility-change", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const handleToggle = (key: keyof HomepageSectionVisibility, title: string) => {
    const updated = adminService.toggleSectionVisibility(key);
    setVisibility(updated);
    const isNowLive = updated[key];
    if (isNowLive) {
      showToast.success(
        "Section Set to Live",
        `"${title}" is now visible to all website visitors.`,
      );
    } else {
      showToast.info("Section Hidden", `"${title}" is now hidden from public website visitors.`);
    }
  };

  const handleSetAll = (live: boolean) => {
    const updated = adminService.setAllSectionsVisibility(live);
    setVisibility(updated);
    if (live) {
      showToast.success("All Sections Live", "All 13 homepage sections are now visible.");
    } else {
      showToast.info("Sections Hidden", "All homepage sections are now hidden from viewers.");
    }
  };

  const handleResetDefaults = () => {
    const updated = adminService.resetSectionVisibility();
    setVisibility(updated);
    showToast.success("Defaults Restored", "All homepage sections restored to default visibility.");
  };

  const liveCount = Object.values(visibility).filter(Boolean).length;
  const hiddenCount = SECTION_DEFINITIONS.length - liveCount;

  const filteredSections = SECTION_DEFINITIONS.filter((sec) => {
    const isLive = visibility[sec.key];
    if (filterState === "live" && !isLive) return false;
    if (filterState === "hidden" && isLive) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        sec.title.toLowerCase().includes(q) ||
        sec.tagline.toLowerCase().includes(q) ||
        sec.description.toLowerCase().includes(q) ||
        sec.placement.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 text-bone">
      {/* Top Banner & Context */}
      <div className="border border-hairline bg-charcoal/40 p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="p-1.5 border border-emerald/40 bg-emerald/10 text-emerald">
                <Eye className="w-4 h-4" />
              </span>
              <h2 className="font-display text-2xl text-bone">
                Homepage Section Visibility Control
              </h2>
            </div>
            <p className="text-xs text-bone/65 leading-relaxed">
              Control exactly what visitors see on the storefront homepage. Toggle any section
              between <strong className="text-emerald font-medium">Live</strong> (visible to public
              shoppers) and <strong className="text-amber-400 font-medium">Hidden</strong>{" "}
              (completely omitted from the homepage for viewers).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-charcoal/80 border border-hairline px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-emerald animate-pulse"></span>
              <span className="text-xs font-mono text-emerald">{liveCount} Live</span>
              <span className="text-bone/30">/</span>
              <span className="text-xs font-mono text-amber-400">{hiddenCount} Hidden</span>
            </div>

            <Link
              to="/"
              target="_blank"
              className="flex items-center gap-1.5 border border-bone/30 hover:border-emerald bg-charcoal/60 px-4 py-2 text-[10px] tracking-widest uppercase text-bone hover:text-emerald transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Preview Storefront
            </Link>
          </div>
        </div>

        {/* Global Quick Action Toggles */}
        <div className="mt-6 pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleSetAll(true)}
              className="px-3 py-1.5 border border-emerald/50 bg-emerald/10 hover:bg-emerald text-emerald hover:text-bone text-[10px] tracking-wider uppercase font-mono transition-all"
            >
              Make All 13 Sections Live
            </button>
            <button
              onClick={handleResetDefaults}
              className="px-3 py-1.5 border border-hairline hover:border-bone/50 text-bone/70 hover:text-bone text-[10px] tracking-wider uppercase font-mono transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              Reset to Defaults
            </button>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-bone/55">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald inline mr-1" />
            Changes take effect instantly without restarting the server
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-charcoal/20 border border-hairline p-4">
        <div className="flex items-center gap-2">
          {(["all", "live", "hidden"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilterState(mode)}
              className={`px-3 py-1.5 text-[10px] tracking-widest uppercase border transition-all ${
                filterState === mode
                  ? "bg-bone text-charcoal border-bone font-bold"
                  : "border-hairline text-bone/60 hover:text-bone hover:border-bone/30"
              }`}
            >
              {mode === "all" && `All Sections (${SECTION_DEFINITIONS.length})`}
              {mode === "live" && `Live (${liveCount})`}
              {mode === "hidden" && `Hidden (${hiddenCount})`}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-bone/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search section name or content..."
            className="w-full bg-charcoal/50 border border-hairline pl-9 pr-3 py-1.5 text-xs text-bone placeholder:text-bone/40 outline-none focus:border-emerald"
          />
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-3">
        {filteredSections.length === 0 ? (
          <div className="border border-hairline bg-charcoal/30 p-12 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-bone/40 mx-auto" />
            <p className="font-display text-lg text-bone">No matching sections found</p>
            <p className="text-xs text-bone/55">
              Clear your search query or change the filter tabs above.
            </p>
          </div>
        ) : (
          filteredSections.map((sec) => {
            const isLive = !!visibility[sec.key];
            const Icon = sec.icon;

            return (
              <div
                key={sec.key}
                id={`admin-section-${sec.key}`}
                className={`border transition-all duration-300 p-5 lg:p-6 ${
                  isLive
                    ? "border-hairline bg-charcoal/30 hover:border-emerald/40"
                    : "border-amber-500/30 bg-amber-950/10"
                }`}
              >
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
                  {/* Left: Meta details */}
                  <div className="flex items-start gap-4 flex-1">
                    <div
                      className={`p-3 border shrink-0 transition-colors ${
                        isLive
                          ? "border-emerald/40 bg-emerald/10 text-emerald"
                          : "border-amber-500/40 bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[10px] text-bone/40 tracking-wider">
                          #{sec.number}
                        </span>
                        <h3 className="font-display text-lg text-bone leading-none">{sec.title}</h3>
                        <span className="text-xs italic text-emerald font-display">
                          “{sec.tagline}”
                        </span>
                      </div>

                      <p className="text-xs text-bone/70 leading-relaxed max-w-3xl">
                        {sec.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] font-mono text-bone/45">
                        <span>Placement: {sec.placement}</span>
                        <span>·</span>
                        <span>Type: {sec.mediaType}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Toggle Status and Controls */}
                  <div className="flex items-center gap-4 self-end lg:self-center shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 w-full lg:w-auto justify-between lg:justify-end">
                    <div className="text-right">
                      {isLive ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 border border-emerald/40 bg-emerald/10 text-emerald text-[10px] tracking-wider uppercase font-bold font-mono">
                          <span className="h-2 w-2 rounded-full bg-emerald animate-pulse"></span>
                          Live on Website
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 border border-amber-500/40 bg-amber-500/10 text-amber-400 text-[10px] tracking-wider uppercase font-bold font-mono">
                          <EyeOff className="w-3 h-3 text-amber-400" />
                          Hidden from Viewers
                        </span>
                      )}
                    </div>

                    {/* Interactive Switch */}
                    <button
                      onClick={() => handleToggle(sec.key, sec.title)}
                      className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald focus:ring-offset-2 focus:ring-offset-charcoal ${
                        isLive ? "bg-emerald" : "bg-charcoal border border-hairline"
                      }`}
                      aria-label={`Toggle visibility of ${sec.title}`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-bone transition-transform ${
                          isLive ? "translate-x-9" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
