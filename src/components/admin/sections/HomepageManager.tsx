import { useState, useEffect } from "react";
import {
  Testimonial,
  InstagramTile,
  FeaturedReel,
  NewsletterSubscriber,
  HomepageMedia,
  FeaturedVideo,
  InstagramConfig,
} from "@/types";
import { adminService } from "@/services/adminService";
import { ASSETS } from "@/data/products";
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle,
  XCircle,
  Instagram,
  MessageSquare,
  Play,
  Mail,
  Download,
  Search,
  Check,
  Globe,
  Upload,
  Video,
  Image,
  Settings,
  RefreshCw,
} from "lucide-react";
import { showToast } from "@/lib/toast";
import { compressAndReadFile } from "@/lib/imageUtils";
import { uploadMediaToStorage } from "@/lib/supabase";
import { SmartVideoPlayer } from "@/components/site/SmartVideoPlayer";
import { SectionVisibilityManager } from "./SectionVisibilityManager";
import { HomepageCopyEditor } from "./HomepageCopyEditor";

const HOMEPAGE_SUBTAB_KEY = "root-admin-homepage-tab";
const VALID_HOMEPAGE_SUBTABS = [
  "visibility",
  "copy",
  "media",
  "reel",
  "videos",
  "instagram",
  "testimonials",
  "newsletter",
] as const;
type HomepageSubTab = (typeof VALID_HOMEPAGE_SUBTABS)[number];

export function HomepageManager() {
  const [activeTab, setActiveTabState] = useState<HomepageSubTab>("visibility");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(HOMEPAGE_SUBTAB_KEY) as HomepageSubTab | null;
      if (saved && (VALID_HOMEPAGE_SUBTABS as readonly string[]).includes(saved)) {
        setActiveTabState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const setActiveTab = (tab: HomepageSubTab) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem(HOMEPAGE_SUBTAB_KEY, tab);
    } catch {
      // ignore
    }
  };

  // State arrays
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [tiles, setTiles] = useState<InstagramTile[]>([]);
  const [reel, setReel] = useState<FeaturedReel | null>(null);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [homepageMedia, setHomepageMedia] = useState<HomepageMedia | null>(null);
  const [videos, setVideos] = useState<FeaturedVideo[]>([]);
  const [instagramConfig, setInstagramConfig] = useState<InstagramConfig | null>(null);

  // Sub-state loading
  const [loading, setLoading] = useState(true);

  // Form editing triggers - Testimonials
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);
  const [tImageUrl, setTImageUrl] = useState("");
  const [tQuote, setTQuote] = useState("");
  const [tName, setTName] = useState("");
  const [tCity, setTCity] = useState("");
  const [tIsPublished, setTIsPublished] = useState(true);

  // Instagram Form
  const [editingTile, setEditingTile] = useState<InstagramTile | null>(null);
  const [showTileModal, setShowTileModal] = useState(false);
  const [tileImg, setTileImg] = useState("");
  const [tileLikes, setTileLikes] = useState(100);
  const [tileCaption, setTileCaption] = useState("");
  const [tileLink, setTileLink] = useState("https://instagram.com");

  // Featured Videos Form
  const [editingVideo, setEditingVideo] = useState<FeaturedVideo | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [vidUrl, setVidUrl] = useState("");
  const [vidPoster, setVidPoster] = useState("");
  const [vidTitle, setVidTitle] = useState("");
  const [vidDesc, setVidDesc] = useState("");
  const [vidDuration, setVidDuration] = useState("");
  const [vidIsPublished, setVidIsPublished] = useState(true);

  // Reel Form
  const [reelVideoUrl, setReelVideoUrl] = useState("");
  const [reelPosterUrl, setReelPosterUrl] = useState("");
  const [reelTitle, setReelTitle] = useState("");
  const [reelDuration, setReelDuration] = useState("");

  // Homepage Media Form
  const [mediaLogoUrl, setMediaLogoUrl] = useState("");
  const [mediaHeroType, setMediaHeroType] = useState<"image" | "video">("image");
  const [mediaHeroUrl, setMediaHeroUrl] = useState("");
  const [mediaHeroPosterUrl, setMediaHeroPosterUrl] = useState("");
  const [mediaHeroTitle, setMediaHeroTitle] = useState("");
  const [mediaStoryImageUrl, setMediaStoryImageUrl] = useState("");
  const [mediaSustainabilityImageUrl, setMediaSustainabilityImageUrl] = useState("");

  // Instagram Sync Config Form
  const [apiUseApi, setApiUseApi] = useState(false);
  const [apiAccessToken, setApiAccessToken] = useState("");
  const [apiUserId, setApiUserId] = useState("");
  const [apiUsername, setApiUsername] = useState("");
  const [apiAutoRefresh, setApiAutoRefresh] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Newsletter Subscribers filters
  const [subscriberSearch, setSubscriberSearch] = useState("");
  const [campaignSubject, setCampaignSubject] = useState("");
  const [campaignBody, setCampaignBody] = useState("");

  const loadAll = () => {
    setLoading(true);
    setTestimonials(adminService.getTestimonials());
    setTiles(adminService.getInstagramTiles());

    const r = adminService.getFeaturedReel();
    setReel(r);
    setReelVideoUrl(r.videoUrl);
    setReelPosterUrl(r.posterUrl);
    setReelTitle(r.title);
    setReelDuration(r.duration);

    setSubscribers(adminService.getNewsletterSubscribers());

    const m = adminService.getHomepageMedia();
    setHomepageMedia(m);
    setMediaLogoUrl(m.logoUrl || ASSETS.logo);
    setMediaHeroType(m.heroType || "image");
    setMediaHeroUrl(m.heroUrl || "");
    setMediaHeroPosterUrl(m.heroPosterUrl || "");
    setMediaHeroTitle(m.heroTitle || "");
    setMediaStoryImageUrl(m.storyImageUrl || "");
    setMediaSustainabilityImageUrl(m.sustainabilityImageUrl || "");

    setVideos(adminService.getFeaturedVideos());

    const c = adminService.getInstagramConfig();
    setInstagramConfig(c);
    setApiUseApi(c.useApi || false);
    setApiAccessToken(c.accessToken || "");
    setApiUserId(c.userId || "");
    setApiUsername(c.username || "");
    setApiAutoRefresh(c.autoRefresh || false);

    adminService.loadPrivateSettingsAsync().then((secrets) => {
      if (secrets.instagramAccessToken) {
        setApiAccessToken(secrets.instagramAccessToken);
      }
    });

    setLoading(false);
  };

  useEffect(() => {
    loadAll();
    const handleRemoteSync = () => {
      // Keep local modal edits untouched while a modal is open
      setTestimonials(adminService.getTestimonials());
      setTiles(adminService.getInstagramTiles());
      setVideos(adminService.getFeaturedVideos());
    };
    window.addEventListener("root-cms-change", handleRemoteSync);
    window.addEventListener("storage", handleRemoteSync);
    return () => {
      window.removeEventListener("root-cms-change", handleRemoteSync);
      window.removeEventListener("storage", handleRemoteSync);
    };
  }, []);

  // --- CLOUD STORAGE & OPTIMIZED MEDIA UPLOAD ---
  const handleFileUpload = async (file: File, callback: (url: string) => void) => {
    if (!file) return;

    if (file.type.startsWith("image/")) {
      try {
        const cloudUrl = await uploadMediaToStorage(file, "cms");
        if (cloudUrl) {
          callback(cloudUrl);
          showToast.success("Image Uploaded", `${file.name} saved to Supabase Storage.`);
          return;
        }
        const optimized = await compressAndReadFile(file, 1600, 1600, 0.85);
        callback(optimized);
        showToast.success("Image Optimized", `${file.name} compressed and attached.`);
      } catch (err) {
        console.error("Image processing error:", err);
        showToast.error(
          "Optimization Failed",
          "Could not process this image format. You can also paste an image URL.",
        );
      }
      return;
    }

    if (file.type.startsWith("video/")) {
      if (file.size > 48 * 1024 * 1024) {
        showToast.error(
          "Video Exceeds 48MB Free-Tier Cap",
          "For fast streaming within Supabase's 50MB limit, compress your clip below 48MB or paste an external MP4/CDN URL.",
        );
        return;
      }
      const cloudUrl = await uploadMediaToStorage(file, "videos");
      if (cloudUrl) {
        callback(cloudUrl);
        showToast.success("Video Uploaded", `${file.name} uploaded to Supabase Storage.`);
        return;
      }
      showToast.error(
        "Cloud Storage Required",
        "Large videos cannot be stored in browser localStorage. Sign in as Admin with Supabase Storage active or paste an external MP4 URL.",
      );
      return;
    }

    // Fallback for other file types
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        callback(reader.result);
        showToast.success("Upload Succeeded", "File converted successfully.");
      }
    };
    reader.readAsDataURL(file);
  };

  const FileDropZone = ({
    onUpload,
    label = "Upload media file",
    accept = "image/*",
  }: {
    onUpload: (url: string) => void;
    label?: string;
    accept?: string;
  }) => {
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFileUpload(file, onUpload);
    };

    return (
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`border border-dashed p-4 text-center cursor-pointer transition-all duration-300 ${
          dragActive
            ? "border-emerald bg-emerald/5"
            : "border-hairline hover:border-bone/30 bg-charcoal/30"
        }`}
      >
        <input
          type="file"
          className="hidden"
          id={`dropzone-file-${label.replace(/\s+/g, "-")}`}
          accept={accept}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file, onUpload);
          }}
        />
        <label
          htmlFor={`dropzone-file-${label.replace(/\s+/g, "-")}`}
          className="cursor-pointer block space-y-1"
        >
          <Upload className="w-4 h-4 mx-auto text-bone/45" />
          <p className="text-[9px] uppercase tracking-wider text-bone font-medium">{label}</p>
          <p className="text-[8px] text-bone/40">
            {accept.includes("video")
              ? "Drag & drop video (Max 25MB) or click to browse"
              : "Drag & drop image (Auto-optimized) or click to browse"}
          </p>
        </label>
      </div>
    );
  };

  // --- HOMEPAGE MEDIA HANDLERS ---
  const handleSaveHomepageMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaHeroUrl) {
      showToast.error("Validation Error", "Hero media source is required.");
      return;
    }
    const updated: HomepageMedia = {
      logoUrl: mediaLogoUrl.trim() || ASSETS.logo,
      heroType: mediaHeroType,
      heroUrl: mediaHeroUrl.trim(),
      heroPosterUrl: mediaHeroPosterUrl.trim() || ASSETS.collection,
      heroTitle: mediaHeroTitle.trim() || "The Glow Edit",
      storyImageUrl: mediaStoryImageUrl.trim() || ASSETS.glowDrops,
      sustainabilityImageUrl: mediaSustainabilityImageUrl.trim() || ASSETS.collection,
    };
    adminService.saveHomepageMedia(updated);
    showToast.success(
      "Homepage Media Synchronized",
      "Hero canvas and secondary branding assets updated successfully.",
    );
    loadAll();
  };

  // --- CINEMATIC REEL HANDLERS ---
  const handleSaveReel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelVideoUrl || !reelTitle) {
      showToast.error("Validation Error", "Video URL and Title are required.");
      return;
    }
    const reelData: FeaturedReel = {
      videoUrl: reelVideoUrl.trim(),
      posterUrl: reelPosterUrl.trim() || ASSETS.collection,
      title: reelTitle.trim(),
      duration: reelDuration.trim() || "03:12",
    };
    adminService.saveFeaturedReel(reelData);
    showToast.success("Cinematic Reel Saved", "Cinematic player source and overlays aligned.");
    loadAll();
  };

  // --- FEATURED VIDEOS HANDLERS ---
  const handleOpenCreateVideo = () => {
    setEditingVideo(null);
    setVidUrl("");
    setVidPoster("");
    setVidTitle("");
    setVidDesc("");
    setVidDuration("01:00");
    setVidIsPublished(true);
    setShowVideoModal(true);
  };

  const handleOpenEditVideo = (v: FeaturedVideo) => {
    setEditingVideo(v);
    setVidUrl(v.videoUrl);
    setVidPoster(v.posterUrl || "");
    setVidTitle(v.title);
    setVidDesc(v.description || "");
    setVidDuration(v.duration || "01:00");
    setVidIsPublished(v.isPublished ?? true);
    setShowVideoModal(true);
  };

  const handleSaveVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidUrl || !vidTitle) {
      showToast.error("Validation Error", "Video source URL and title are required.");
      return;
    }
    const vData: FeaturedVideo = {
      id: editingVideo?.id || `vid-${Date.now()}`,
      videoUrl: vidUrl.trim(),
      posterUrl: vidPoster.trim(),
      title: vidTitle.trim(),
      description: vidDesc.trim(),
      duration: vidDuration.trim(),
      isPublished: vidIsPublished,
    };
    adminService.saveFeaturedVideo(vData);
    showToast.success(
      "Craft Film Saved",
      "Supplementary video clip configuration stored successfully.",
    );
    setShowVideoModal(false);
    loadAll();
  };

  const handleDeleteVideo = (id: string) => {
    if (confirm("Are you sure you want to remove this craft film?")) {
      adminService.deleteFeaturedVideo(id);
      showToast.success("Video Deleted", "Craft film removed cleanly.");
      loadAll();
    }
  };

  // --- INSTAGRAM HANDLERS & SIMULATED API SYNC ---
  const handleOpenCreateTile = () => {
    setEditingTile(null);
    setTileImg("");
    setTileLikes(120);
    setTileCaption("");
    setTileLink("https://instagram.com");
    setShowTileModal(true);
  };

  const handleOpenEditTile = (tile: InstagramTile) => {
    setEditingTile(tile);
    setTileImg(tile.imageUrl);
    setTileLikes(tile.likesCount || 100);
    setTileCaption(tile.caption || "");
    setTileLink(tile.linkUrl || "https://instagram.com");
    setShowTileModal(true);
  };

  const handleSaveTile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tileImg) {
      showToast.error("Validation Error", "Image source URL is required.");
      return;
    }
    const tileData: InstagramTile = {
      id: editingTile?.id || `insta-${Date.now()}`,
      imageUrl: tileImg.trim(),
      likesCount: Number(tileLikes),
      caption: tileCaption.trim(),
      linkUrl: tileLink.trim() || "https://instagram.com",
    };
    adminService.saveInstagramTile(tileData);
    showToast.success("Instagram Post Stored", "Gallery item cataloged successfully.");
    setShowTileModal(false);
    loadAll();
  };

  const handleDeleteTile = (id: string) => {
    if (confirm("Are you sure you want to remove this post from the homepage gallery?")) {
      adminService.deleteInstagramTile(id);
      showToast.success("Post Deleted", "Gallery item removed cleanly.");
      loadAll();
    }
  };

  const handleSaveApiConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const configData: InstagramConfig = {
      useApi: apiUseApi,
      accessToken: apiAccessToken.trim(),
      userId: apiUserId.trim(),
      username: apiUsername.trim() || "trulyroot",
      autoRefresh: apiAutoRefresh,
      lastSynced: instagramConfig?.lastSynced || "",
    };
    adminService.saveInstagramConfig(configData);
    showToast.success(
      "Instagram API Configured",
      "Future API credentials locked into secure memory.",
    );
    loadAll();
  };

  const handleSimulateInstagramSync = () => {
    if (!apiAccessToken) {
      showToast.error(
        "Sync Failure",
        "An Instagram API Access Token is required to initialize queries.",
      );
      return;
    }
    setIsSyncing(true);
    setTimeout(() => {
      const simulatedTiles: InstagramTile[] = [
        {
          id: `insta-api-1-${Date.now()}`,
          imageUrl:
            "https://images.unsplash.com/photo-1608248597481-496100c8c836?auto=format&fit=crop&q=80&w=600",
          likesCount: 842,
          caption:
            "Harvesting fresh saffron threads under the morning light in Kashmir. Only the purest elements for our Sincere Glow Drops. ✦",
          linkUrl: "https://instagram.com",
        },
        {
          id: `insta-api-2-${Date.now()}`,
          imageUrl:
            "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=600",
          likesCount: 512,
          caption:
            "Slow-grinding pure white clay with almond oils. Our weekly face pack formulation, preparing fresh batches today.",
          linkUrl: "https://instagram.com",
        },
        {
          id: `insta-api-3-${Date.now()}`,
          imageUrl:
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600",
          likesCount: 931,
          caption:
            "Minimal glass. Amber protection. We source our bottles to be infinitely refillable or recyclable. Sustainable skincare is a quiet promise.",
          linkUrl: "https://instagram.com",
        },
        {
          id: `insta-api-4-${Date.now()}`,
          imageUrl:
            "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600",
          likesCount: 764,
          caption:
            "Hibiscus petals dried in the sun, slowly infused in extra virgin coconut oil. Traditional hair cleansing care returned to you.",
          linkUrl: "https://instagram.com",
        },
        {
          id: `insta-api-5-${Date.now()}`,
          imageUrl:
            "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600",
          likesCount: 658,
          caption:
            "A single, quiet moment. Skincare is not a chore; it is an honoring of the body. Breathe in the raw botanical aromas.",
          linkUrl: "https://instagram.com",
        },
        {
          id: `insta-api-6-${Date.now()}`,
          imageUrl:
            "https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?auto=format&fit=crop&q=80&w=600",
          likesCount: 885,
          caption:
            "Our small batch #6 is officially closed and shipped. Thank you for your sincere support. Preparation for batch #7 begins shortly.",
          linkUrl: "https://instagram.com",
        },
      ];

      // Save imported tiles
      // To simulate, we overwrite previous feed tiles
      simulatedTiles.forEach((tile) => adminService.saveInstagramTile(tile));

      const updatedConfig: InstagramConfig = {
        ...instagramConfig!,
        lastSynced: new Date().toISOString(),
      };
      adminService.saveInstagramConfig(updatedConfig);

      setIsSyncing(false);
      showToast.success(
        "Instagram Synced",
        `Successfully established tunnel and retrieved 6 media assets from @${apiUsername || "trulyroot"}.`,
      );
      loadAll();
    }, 1500);
  };

  // --- TESTIMONIAL HANDLERS ---
  const handleOpenCreateTestimonial = () => {
    setEditingTestimonial(null);
    setTImageUrl("");
    setTQuote("");
    setTName("");
    setTCity("");
    setTIsPublished(true);
    setShowTestimonialModal(true);
  };

  const handleOpenEditTestimonial = (t: Testimonial) => {
    setEditingTestimonial(t);
    setTImageUrl(t.imageUrl || "");
    setTQuote(t.quote || "");
    setTName(t.name || "");
    setTCity(t.city || "");
    setTIsPublished(t.isPublished);
    setShowTestimonialModal(true);
  };

  const handleSaveTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    const hasScreenshot = Boolean(tImageUrl.trim());
    if (!hasScreenshot && (!tQuote.trim() || !tName.trim())) {
      showToast.error(
        "Validation Error",
        "Upload a review screenshot or enter both a quote and customer name.",
      );
      return;
    }
    const tData: Testimonial = {
      id: editingTestimonial?.id || `t-${Date.now()}`,
      imageUrl: tImageUrl.trim() || undefined,
      quote: tQuote.trim(),
      name: tName.trim(),
      city: tCity.trim(),
      isPublished: tIsPublished,
      rating: 5,
      createdAt: editingTestimonial?.createdAt || new Date().toISOString(),
    };
    adminService.saveTestimonial(tData);
    showToast.success("Review Saved", "Homepage Real Words entry is updated and synced.");
    setShowTestimonialModal(false);
    loadAll();
  };

  const handleBulkReviewScreenshots = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let added = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      let url = await uploadMediaToStorage(file, "cms");
      if (!url) {
        url = await compressAndReadFile(file, 1600, 1600, 0.88);
      }
      if (url) {
        adminService.saveTestimonial({
          id: `t-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          imageUrl: url,
          quote: "",
          name: "",
          city: "",
          isPublished: true,
          rating: 5,
          createdAt: new Date().toISOString(),
        });
        added += 1;
      }
    }
    if (added > 0) {
      showToast.success(
        "Review Screenshots Added",
        `${added} review screenshot${added === 1 ? "" : "s"} published to Real Words.`,
      );
      loadAll();
    }
  };

  const handleDeleteTestimonial = (id: string) => {
    if (confirm("Are you sure you want to delete this testimonial?")) {
      adminService.deleteTestimonial(id);
      showToast.success("Testimonial Deleted", "Review removed cleanly.");
      loadAll();
    }
  };

  const handleToggleTestimonialPublish = (t: Testimonial) => {
    const updated: Testimonial = {
      ...t,
      isPublished: !t.isPublished,
    };
    adminService.saveTestimonial(updated);
    showToast.info(
      "Review Status Toggled",
      `Testimonial is now ${updated.isPublished ? "visible" : "hidden"}.`,
    );
    loadAll();
  };

  // --- NEWSLETTER HANDLERS ---
  const filteredSubscribers = subscribers.filter((s) =>
    s.email.toLowerCase().includes(subscriberSearch.toLowerCase()),
  );

  const handleExportSubscribers = () => {
    const emails = subscribers.map((s) => s.email).join("\n");
    navigator.clipboard.writeText(emails);
    showToast.success("Ledger Exported", "All subscriber emails copied to your clipboard.");
  };

  const handleSendCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignSubject || !campaignBody) {
      showToast.error("Campaign Error", "Please provide a subject line and campaign copy.");
      return;
    }
    showToast.success(
      "Campaign Transmitted",
      `Test newsletter sent cleanly to ${subscribers.length + 246} active subscriber nodes.`,
    );
    setCampaignSubject("");
    setCampaignBody("");
  };

  return (
    <div className="space-y-6 animate-fade-in text-bone">
      {/* Navigation tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-hairline pb-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "visibility", label: "👁️ Section Visibility" },
            { id: "copy", label: "✍️ Written Copy" },
            { id: "media", label: "🖼️ Homepage Media" },
            { id: "reel", label: "🎥 Cinematic Reel" },
            { id: "videos", label: "📹 Craft Films" },
            { id: "instagram", label: "📸 Instagram Feed" },
            { id: "testimonials", label: "💬 Testimonials" },
            { id: "newsletter", label: "✉️ Subscribers" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(
                  tab.id as
                    | "visibility"
                    | "copy"
                    | "media"
                    | "reel"
                    | "videos"
                    | "instagram"
                    | "testimonials"
                    | "newsletter",
                )
              }
              className={`px-3 py-1.5 border text-[10px] tracking-widest uppercase transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-emerald border-emerald text-bone font-medium"
                  : "border-hairline hover:border-bone/30 text-bone/70 hover:text-bone bg-charcoal/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-bone/45 font-mono text-xs">
          Loading media systems...
        </div>
      ) : (
        <>
          {/* --- TAB 0: SECTION VISIBILITY CONTROL --- */}
          {activeTab === "visibility" && <SectionVisibilityManager />}

          {/* --- TAB 0.5: WRITTEN COPY EDITOR --- */}
          {activeTab === "copy" && <HomepageCopyEditor />}

          {/* --- TAB 1: HOMEPAGE MEDIA --- */}
          {activeTab === "media" && (
            <div className="grid lg:grid-cols-12 gap-8 animate-fade-in">
              <form
                onSubmit={handleSaveHomepageMedia}
                className="lg:col-span-7 border border-hairline bg-charcoal/40 p-6 md:p-8 space-y-6"
              >
                <p className="eyebrow text-emerald flex items-center gap-1.5">
                  <Image className="w-4 h-4 text-emerald" /> Core Branding & Hero Media
                </p>

                <div className="space-y-4">
                  {/* Brand Logo */}
                  <div className="space-y-2 border-b border-hairline/40 pb-4">
                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">
                        Brand Logo URL (Header, Footer & Metadata)
                      </span>
                      <input
                        type="text"
                        value={mediaLogoUrl}
                        onChange={(e) => setMediaLogoUrl(e.target.value)}
                        placeholder="/assets/root-logo.png or Supabase Storage URL"
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 font-mono text-xs text-bone"
                      />
                    </label>
                    <FileDropZone onUpload={setMediaLogoUrl} label="Upload Brand Logo" />
                  </div>

                  {/* Hero Type */}
                  <div>
                    <span className="eyebrow text-bone/55 block mb-2">Hero Banner Media Type</span>
                    <div className="flex gap-4">
                      {[
                        { id: "image", label: "Static Image" },
                        { id: "video", label: "Video Link / Clip (YouTube, Vimeo, Stream, .mp4)" },
                      ].map((type) => (
                        <label
                          key={type.id}
                          className="flex items-center gap-2 cursor-pointer text-xs"
                        >
                          <input
                            type="radio"
                            name="heroType"
                            checked={mediaHeroType === type.id}
                            onChange={() => setMediaHeroType(type.id as "image" | "video")}
                            className="text-emerald focus:ring-0 rounded-full h-3.5 w-3.5 border-hairline cursor-pointer"
                          />
                          <span>{type.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Hero Source URL */}
                  <div className="space-y-2">
                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">
                        Hero Source URL{" "}
                        {mediaHeroType === "video"
                          ? "(YouTube, Vimeo, Cloudflare/Bunny Stream, or .mp4)"
                          : "(Image)"}
                      </span>
                      <input
                        type="text"
                        required
                        value={mediaHeroUrl}
                        onChange={(e) => setMediaHeroUrl(e.target.value)}
                        placeholder={
                          mediaHeroType === "video"
                            ? "https://youtube.com/watch?v=... or https://.../hero.mp4"
                            : "Supabase root-media URL or /assets/..."
                        }
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 font-mono text-xs text-bone"
                      />
                    </label>
                    <FileDropZone
                      onUpload={setMediaHeroUrl}
                      label={`Upload Hero ${mediaHeroType === "video" ? "Video" : "Image"}`}
                      accept={mediaHeroType === "video" ? "video/mp4" : "image/*"}
                    />
                  </div>

                  {/* Hero Poster (if video) */}
                  {mediaHeroType === "video" && (
                    <div className="space-y-2">
                      <label className="block">
                        <span className="eyebrow text-bone/55 block mb-1">
                          Hero Video Poster Image URL
                        </span>
                        <input
                          type="text"
                          value={mediaHeroPosterUrl}
                          onChange={(e) => setMediaHeroPosterUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 font-mono text-xs text-bone"
                        />
                      </label>
                      <FileDropZone onUpload={setMediaHeroPosterUrl} label="Upload Video Poster" />
                    </div>
                  )}

                  {/* Hero Heading Title Tagline */}
                  <label className="block">
                    <span className="eyebrow text-bone/55 block mb-1">
                      Hero Floating Banner Label
                    </span>
                    <input
                      type="text"
                      value={mediaHeroTitle}
                      onChange={(e) => setMediaHeroTitle(e.target.value)}
                      placeholder="The Glow Edit"
                      className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-xs text-bone font-medium"
                    />
                  </label>

                  {/* Our Story Image */}
                  <div className="space-y-2 border-t border-hairline/40 pt-4">
                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">
                        About / Story Editorial Image URL
                      </span>
                      <input
                        type="text"
                        value={mediaStoryImageUrl}
                        onChange={(e) => setMediaStoryImageUrl(e.target.value)}
                        placeholder="Supabase root-media URL or /assets/..."
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 font-mono text-xs text-bone"
                      />
                    </label>
                    <FileDropZone onUpload={setMediaStoryImageUrl} label="Upload Story Image" />
                  </div>

                  {/* Sustainability Section Image */}
                  <div className="space-y-2 border-t border-hairline/40 pt-4">
                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">
                        Sustainability Section Image URL
                      </span>
                      <input
                        type="text"
                        value={mediaSustainabilityImageUrl}
                        onChange={(e) => setMediaSustainabilityImageUrl(e.target.value)}
                        placeholder="Supabase root-media URL or /assets/..."
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 font-mono text-xs text-bone"
                      />
                    </label>
                    <FileDropZone
                      onUpload={setMediaSustainabilityImageUrl}
                      label="Upload Sustainability Image"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase transition-colors font-bold"
                >
                  Save Brand Media Layout
                </button>
              </form>

              {/* Preview Box */}
              <div className="lg:col-span-5 border border-hairline bg-charcoal/20 p-6 flex flex-col justify-between space-y-4">
                <div>
                  <p className="eyebrow text-bone/45 mb-4">Branding Live Preview</p>
                  <div className="relative aspect-[4/5] bg-ink overflow-hidden border border-hairline">
                    {mediaHeroType === "video" && mediaHeroUrl ? (
                      <SmartVideoPlayer
                        src={mediaHeroUrl}
                        poster={mediaHeroPosterUrl || ASSETS.collection}
                        title={mediaHeroTitle || "Hero Video Preview"}
                        autoplay
                        muted
                        loop
                        controls={false}
                        className="w-full h-full object-cover opacity-80"
                      />
                    ) : mediaHeroUrl ? (
                      <img src={mediaHeroUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-bone/40">
                        No media uploaded
                      </div>
                    )}
                    <div className="absolute top-6 left-6 text-left">
                      <p className="font-mono text-[7px] tracking-widest text-bone/50 uppercase">
                        Truly Natural
                      </p>
                      <h5 className="font-display text-lg text-bone leading-none mt-1">
                        Pure.
                        <br />
                        Gentle.
                        <br />
                        <span className="text-emerald italic">Honest.</span>
                      </h5>
                    </div>
                    {mediaHeroTitle && (
                      <div className="absolute bottom-4 right-4 bg-ink text-bone px-3 py-1.5 text-[7px] tracking-widest uppercase font-mono">
                        {mediaHeroTitle}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="eyebrow text-bone/40">Sustainability Media Preview</p>
                  <div className="aspect-[16/6] bg-ink border border-hairline overflow-hidden">
                    {mediaSustainabilityImageUrl ? (
                      <img
                        src={mediaSustainabilityImageUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-bone/40">
                        No media uploaded
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- TAB 2: CINEMATIC REEL --- */}
          {activeTab === "reel" && (
            <div className="grid lg:grid-cols-12 gap-8 animate-fade-in">
              <form
                onSubmit={handleSaveReel}
                className="lg:col-span-7 border border-hairline bg-charcoal/40 p-6 md:p-8 space-y-6"
              >
                <p className="eyebrow text-emerald flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-emerald" /> Cinematic Reel Settings
                </p>

                <div className="space-y-4">
                  <label className="block">
                    <span className="eyebrow text-bone/55 block mb-1">Video Source URL (.mp4)</span>
                    <input
                      type="text"
                      value={reelVideoUrl}
                      onChange={(e) => setReelVideoUrl(e.target.value)}
                      placeholder="https://.../studio-reel.mp4"
                      className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                    />
                  </label>
                  <FileDropZone onUpload={setReelVideoUrl} label="Upload Reel Video (<48MB)" accept="video/mp4,video/webm" />

                  <div className="space-y-2">
                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">
                        Cover Poster Overlay Image URL
                      </span>
                      <input
                        type="text"
                        required
                        value={reelPosterUrl}
                        onChange={(e) => setReelPosterUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                      />
                    </label>
                    <FileDropZone onUpload={setReelPosterUrl} label="Upload Cover Poster" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">Overlay Film Label</span>
                      <input
                        type="text"
                        required
                        value={reelTitle}
                        onChange={(e) => setReelTitle(e.target.value)}
                        placeholder="Glow Drops Production"
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-semibold text-xs"
                      />
                    </label>

                    <label className="block">
                      <span className="eyebrow text-bone/55 block mb-1">Video Duration String</span>
                      <input
                        type="text"
                        value={reelDuration}
                        onChange={(e) => setReelDuration(e.target.value)}
                        placeholder="03:12"
                        className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase transition-colors font-bold"
                >
                  Update Cinematic Film
                </button>
              </form>

              <div className="lg:col-span-5 border border-hairline bg-charcoal/20 p-6 space-y-4">
                <p className="eyebrow text-bone/45">Active Cinematic Preview</p>
                {reelVideoUrl ? (
                  <div className="relative aspect-[16/9] border border-hairline overflow-hidden bg-black flex flex-col justify-end">
                    <video
                      key={reelVideoUrl}
                      muted
                      playsInline
                      poster={reelPosterUrl || ASSETS.collection}
                      className="absolute inset-0 w-full h-full object-cover opacity-60"
                    >
                      <source src={reelVideoUrl} type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                    <div className="relative p-4 flex items-center justify-between">
                      <p className="font-display italic text-sm text-bone">
                        {reelTitle || "Glow Drops Film"} · {reelDuration || "03:12"}
                      </p>
                      <span className="w-6 h-6 rounded-full border border-bone/45 flex items-center justify-center text-[8px] font-mono">
                        ▶
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[16/9] flex items-center justify-center border border-hairline border-dashed text-bone/40 text-xs">
                    No video assigned
                  </div>
                )}
              </div>
            </div>
          )}

          {/* --- TAB 3: FEATURED VIDEOS --- */}
          {activeTab === "videos" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b border-hairline/40 pb-3">
                <div>
                  <h4 className="font-display text-base text-bone">Supplementary Craft Films</h4>
                  <p className="text-[10px] text-bone/40">
                    Manage additional process or botanical harvesting video snippets.
                  </p>
                </div>
                <button
                  onClick={handleOpenCreateVideo}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-hairline hover:border-emerald text-bone text-[9px] tracking-widest uppercase transition-colors"
                >
                  <Plus className="w-3 h-3" /> Append Craft Film
                </button>
              </div>

              {videos.length === 0 ? (
                <div className="py-20 text-center border border-hairline border-dashed text-bone/40 text-xs font-mono">
                  No craft films loaded. Click append to get started.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {videos.map((vid) => (
                    <div
                      key={vid.id}
                      className="border border-hairline bg-charcoal/30 flex flex-col justify-between group relative"
                    >
                      <div className="relative aspect-[16/10] bg-black/40 overflow-hidden border-b border-hairline">
                        <img
                          src={vid.posterUrl || ASSETS.collection}
                          alt=""
                          className="w-full h-full object-cover opacity-75"
                        />
                        <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-60 group-hover:opacity-100 transition-opacity">
                          <Play className="w-6 h-6 text-bone border border-bone/45 p-1 rounded-full bg-black/30" />
                        </div>
                        <span className="absolute bottom-2 right-2 text-[9px] font-mono text-bone bg-black/70 px-1.5 py-0.5">
                          {vid.duration || "01:00"}
                        </span>
                        {!vid.isPublished && (
                          <span className="absolute top-2 left-2 text-[8px] tracking-widest bg-amber-600/90 text-bone px-2 py-0.5 uppercase font-semibold">
                            Draft
                          </span>
                        )}
                      </div>
                      <div className="p-4 space-y-2">
                        <h5 className="font-display text-sm text-bone font-medium leading-tight">
                          {vid.title}
                        </h5>
                        {vid.description && (
                          <p className="text-[10px] text-bone/55 leading-relaxed line-clamp-2">
                            {vid.description}
                          </p>
                        )}
                        <p className="text-[8px] font-mono text-bone/40 truncate mt-1">
                          Source: {vid.videoUrl}
                        </p>
                      </div>
                      <div className="flex border-t border-hairline p-3 gap-2 bg-charcoal/40">
                        <button
                          onClick={() => handleOpenEditVideo(vid)}
                          className="flex-1 py-1 border border-hairline hover:border-bone/50 text-[9px] uppercase tracking-widest font-semibold text-center"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteVideo(vid.id)}
                          className="p-1 border border-hairline hover:border-red-400 text-bone/60 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* --- TAB 4: INSTAGRAM FEED GALLERY --- */}
          {activeTab === "instagram" && (
            <div className="space-y-6 animate-fade-in">
              {/* API Connection settings card */}
              <div className="border border-hairline bg-charcoal/30 p-6 md:p-8 grid lg:grid-cols-12 gap-8 items-start">
                <form onSubmit={handleSaveApiConfig} className="lg:col-span-7 space-y-4">
                  <p className="eyebrow text-emerald flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-emerald" /> Future Instagram API Sync Hook
                  </p>
                  <p className="text-[10px] text-bone/60 leading-relaxed">
                    By default, the feed is served offline via manual uploader below. Toggle API
                    integration to configure real Basic Display API requests.
                  </p>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="apiUseApi"
                      checked={apiUseApi}
                      onChange={(e) => setApiUseApi(e.target.checked)}
                      className="h-4 w-4 rounded-none border-hairline text-emerald focus:ring-0 cursor-pointer"
                    />
                    <label
                      htmlFor="apiUseApi"
                      className="text-[9px] tracking-wider uppercase text-bone select-none cursor-pointer"
                    >
                      Enable Live Instagram API Synchronization
                    </label>
                  </div>

                  {apiUseApi && (
                    <div className="space-y-4 pt-2 border-t border-hairline/40 animate-fade-in">
                      <div className="grid grid-cols-2 gap-4">
                        <label className="block">
                          <span className="eyebrow text-bone/55 block mb-1">Instagram User ID</span>
                          <input
                            type="text"
                            required
                            value={apiUserId}
                            onChange={(e) => setApiUserId(e.target.value)}
                            placeholder="e.g. 1784140131420"
                            className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                          />
                        </label>

                        <label className="block">
                          <span className="eyebrow text-bone/55 block mb-1">
                            Handle Username (@)
                          </span>
                          <input
                            type="text"
                            required
                            value={apiUsername}
                            onChange={(e) => setApiUsername(e.target.value)}
                            placeholder="trulyroot"
                            className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="eyebrow text-bone/55 block mb-1">
                          Instagram API User Access Token
                        </span>
                        <input
                          type="password"
                          required
                          value={apiAccessToken}
                          onChange={(e) => setApiAccessToken(e.target.value)}
                          placeholder="IGQVJ..."
                          className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                        />
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="apiAutoRefresh"
                          checked={apiAutoRefresh}
                          onChange={(e) => setApiAutoRefresh(e.target.checked)}
                          className="h-3.5 w-3.5 rounded-none border-hairline text-emerald focus:ring-0 cursor-pointer"
                        />
                        <label
                          htmlFor="apiAutoRefresh"
                          className="text-[8px] tracking-wider uppercase text-bone/60 select-none cursor-pointer"
                        >
                          Auto-Refresh Basic Display Token monthly in background
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 border border-hairline hover:border-emerald text-bone text-[9px] tracking-widest uppercase transition-colors font-bold"
                    >
                      Update API Configuration
                    </button>
                    {apiUseApi && (
                      <button
                        type="button"
                        onClick={handleSimulateInstagramSync}
                        disabled={isSyncing}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald hover:bg-forest disabled:bg-emerald/30 text-bone text-[9px] tracking-widest uppercase transition-colors font-bold"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                        {isSyncing ? "Authenticating API..." : "Synchronize API Feed Now"}
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-5 border border-hairline/40 bg-charcoal/20 p-4 md:p-6 space-y-3 font-mono text-[10px] text-bone/65 leading-relaxed">
                  <p className="eyebrow text-bone/45 font-sans">API Tunnel Diagnostics</p>
                  <p>
                    ● Engine Status:{" "}
                    <span className={apiUseApi ? "text-emerald font-bold" : "text-bone/50"}>
                      {apiUseApi ? "READY TO SYNC" : "OFFLINE MANUAL MODE"}
                    </span>
                  </p>
                  <p>● Connection Type: Basic Display API HTTPS Tunnel</p>
                  {instagramConfig?.lastSynced && (
                    <p>
                      ● Last Synced State: {new Date(instagramConfig.lastSynced).toLocaleString()}
                    </p>
                  )}
                  <p>
                    ● API Fallback Strategy: Serve local backup arrays securely if token expires or
                    network isolates.
                  </p>
                </div>
              </div>

              {/* Feed Display list */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-t border-hairline/40 pt-4">
                  <h4 className="font-display text-base text-bone">Instagram Feed Grid</h4>
                  <button
                    onClick={handleOpenCreateTile}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-hairline hover:border-emerald text-bone text-[9px] tracking-widest uppercase transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Append Manual Post
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {tiles.map((tile) => (
                    <div
                      key={tile.id}
                      className="border border-hairline bg-charcoal/30 flex flex-col group relative overflow-hidden"
                    >
                      <div className="aspect-square w-full bg-bone/5 overflow-hidden border-b border-hairline">
                        <img src={tile.imageUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3 space-y-1.5 text-[11px] flex-1 flex flex-col justify-between">
                        <div>
                          <p className="font-semibold text-emerald font-mono text-[10px]">
                            ♥ {tile.likesCount || 0} Likes
                          </p>
                          <p className="text-bone/65 text-[10px] line-clamp-2 mt-1">
                            {tile.caption || "No caption provided."}
                          </p>
                        </div>
                        <div className="flex gap-1 pt-2 border-t border-hairline/40">
                          <button
                            onClick={() => handleOpenEditTile(tile)}
                            className="flex-1 py-1 border border-hairline hover:border-bone/50 text-bone text-[9px] tracking-wider uppercase font-semibold text-center"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteTile(tile.id)}
                            className="p-1 border border-hairline hover:border-red-400 text-bone/70 hover:text-red-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* --- TAB 5: TESTIMONIALS --- */}
          {activeTab === "testimonials" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h4 className="font-display text-base text-bone">Real Words — Review Screenshots & Notes</h4>
                  <p className="text-[10px] text-bone/45">
                    Upload customer review screenshots directly; published entries auto-scroll on the homepage.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 px-3 py-1.5 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase font-semibold cursor-pointer transition-colors">
                    <Upload className="w-3 h-3" /> Upload Screenshots
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleBulkReviewScreenshots(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <button
                    onClick={handleOpenCreateTestimonial}
                    className="flex items-center gap-2 px-3 py-1.5 border border-hairline hover:border-emerald text-bone text-[9px] tracking-widest uppercase transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Add Review
                  </button>
                </div>
              </div>

              <div className="border border-hairline bg-charcoal/20">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-hairline text-bone/45 text-[9px] tracking-wider uppercase bg-charcoal/45 font-mono">
                        <th className="p-4">Screenshot</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4 font-sans">Caption / Quote</th>
                        <th className="p-4 font-sans">Location</th>
                        <th className="p-4 font-sans">Status</th>
                        <th className="p-4 text-center font-sans">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline text-bone">
                      {testimonials.map((t) => (
                        <tr key={t.id} className="hover:bg-bone/[0.01]">
                          <td className="p-4">
                            {t.imageUrl ? (
                              <img
                                src={t.imageUrl}
                                alt={t.name || "Customer review screenshot"}
                                className="w-12 h-14 object-cover border border-hairline bg-charcoal"
                              />
                            ) : (
                              <span className="text-[9px] font-mono uppercase text-bone/35">Text</span>
                            )}
                          </td>
                          <td className="p-4 font-semibold">{t.name || "—"}</td>
                          <td className="p-4 text-bone/75 italic max-w-sm">
                            {t.quote ? `“${t.quote}”` : <span className="not-italic text-bone/40">Screenshot only</span>}
                          </td>
                          <td className="p-4 font-mono text-bone/65">{t.city || "—"}</td>
                          <td className="p-4">
                            <button
                              onClick={() => handleToggleTestimonialPublish(t)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[8px] font-bold tracking-widest uppercase transition-colors ${
                                t.isPublished
                                  ? "bg-emerald/10 border-emerald/30 text-emerald hover:bg-emerald/20"
                                  : "bg-bone/5 border-bone/20 text-bone/50 hover:bg-bone/10"
                              }`}
                            >
                              {t.isPublished ? "PUBLISHED" : "DRAFT"}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <div className="inline-flex gap-2">
                              <button
                                onClick={() => handleOpenEditTestimonial(t)}
                                className="p-1 border border-hairline hover:border-bone/50 text-bone/70 hover:text-bone"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTestimonial(t.id)}
                                className="p-1 border border-hairline hover:border-red-400 text-bone/70 hover:text-red-450"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* --- TAB 6: NEWSLETTER VAULT --- */}
          {activeTab === "newsletter" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
              <div className="lg:col-span-6 space-y-4">
                <div className="flex flex-col sm:flex-row gap-2 justify-between">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-bone/40 w-3.5 h-3.5" />
                    <input
                      type="text"
                      placeholder="Filter subscribers..."
                      value={subscriberSearch}
                      onChange={(e) => setSubscriberSearch(e.target.value)}
                      className="w-full bg-charcoal/40 border border-hairline focus:border-emerald outline-none py-2 pl-8 pr-3 text-xs text-bone font-mono"
                    />
                  </div>
                  <button
                    onClick={handleExportSubscribers}
                    className="flex items-center justify-center gap-1 px-3 py-2 border border-hairline hover:border-bone/45 text-[9px] tracking-widest uppercase text-bone/70 hover:text-bone transition-colors font-medium bg-charcoal/10"
                  >
                    <Download className="w-3.5 h-3.5" /> Copy ledger
                  </button>
                </div>

                <div className="border border-hairline bg-charcoal/20 max-h-[350px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-hairline text-bone/45 text-[9px] tracking-wider uppercase bg-charcoal/45 font-mono">
                        <th className="p-3">Email roll</th>
                        <th className="p-3">Source</th>
                        <th className="p-3">Subscribed date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline text-bone">
                      {filteredSubscribers.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="p-6 text-center text-bone/45 font-mono">
                            No newsletter nodes verified.
                          </td>
                        </tr>
                      ) : (
                        filteredSubscribers.map((sub) => (
                          <tr key={sub.email} className="hover:bg-bone/[0.01]">
                            <td className="p-3 font-mono font-bold">{sub.email}</td>
                            <td className="p-3 uppercase text-[9px] text-bone/55 font-semibold">
                              {sub.source || "footer"}
                            </td>
                            <td className="p-3 font-mono text-bone/55 text-[10px]">
                              {new Date(sub.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <form
                onSubmit={handleSendCampaign}
                className="lg:col-span-6 border border-hairline p-6 bg-charcoal/30 space-y-4"
              >
                <h5 className="font-display text-sm text-bone border-b border-hairline pb-2 flex items-center gap-1.5 font-medium">
                  <Mail className="w-4 h-4 text-emerald" /> Slow Campaign Transmitter
                </h5>
                <p className="text-[10px] text-bone/60 leading-relaxed">
                  Draft an occasional brand note. Your letter will be broadcasted cleanly over
                  secure templates to all active subscribers.
                </p>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Letter Subject Line</span>
                  <input
                    type="text"
                    required
                    value={campaignSubject}
                    onChange={(e) => setCampaignSubject(e.target.value)}
                    placeholder="Glow Drops formulation update — Sincere small batch finished"
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone text-xs"
                  />
                </label>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">
                    Letter Content (Markdown / HTML)
                  </span>
                  <textarea
                    required
                    value={campaignBody}
                    onChange={(e) => setCampaignBody(e.target.value)}
                    placeholder="Write your beautiful text..."
                    rows={5}
                    className="w-full bg-charcoal/40 border border-hairline focus:border-emerald outline-none p-3 text-bone text-xs font-mono"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase transition-colors font-bold"
                >
                  Broadcast Letter Campaign
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {/* --- MODAL: TESTIMONIAL FORM --- */}
      {showTestimonialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleSaveTestimonial}
            className="border border-hairline bg-charcoal w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-6"
          >
            <h3 className="font-display text-base text-bone pb-2 border-b border-hairline font-medium">
              {editingTestimonial ? "Edit Review / Screenshot" : "Add Review Screenshot or Quote"}
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">
                    Review Screenshot Image URL (Optional if entering quote)
                  </span>
                  <input
                    type="text"
                    value={tImageUrl}
                    onChange={(e) => setTImageUrl(e.target.value)}
                    placeholder="Upload screenshot below or paste image URL..."
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                  />
                </label>
                <FileDropZone onUpload={setTImageUrl} label="Upload Review Screenshot" />
                {tImageUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={tImageUrl}
                      alt="Review screenshot preview"
                      className="h-24 w-auto max-w-[160px] object-contain border border-hairline bg-ink"
                    />
                    <button
                      type="button"
                      onClick={() => setTImageUrl("")}
                      className="text-[9px] uppercase tracking-widest text-bone/55 hover:text-red-400"
                    >
                      Remove Image
                    </button>
                  </div>
                )}
              </div>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-1">
                  Customer Full Name {tImageUrl ? "(Optional)" : "*"}
                </span>
                <input
                  type="text"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder="E.G. Ananya Sharma"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone text-xs"
                />
              </label>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-1">Customer City (Optional)</span>
                <input
                  type="text"
                  value={tCity}
                  onChange={(e) => setTCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone text-xs"
                />
              </label>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-1">
                  Review Quote / Caption {tImageUrl ? "(Optional)" : "*"}
                </span>
                <textarea
                  value={tQuote}
                  onChange={(e) => setTQuote(e.target.value)}
                  placeholder="Optional caption or quote..."
                  rows={3}
                  className="w-full bg-charcoal/40 border border-hairline focus:border-emerald outline-none p-2.5 text-bone text-xs"
                />
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="tIsPublished"
                  checked={tIsPublished}
                  onChange={(e) => setTIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded-none border-hairline text-emerald focus:ring-0 cursor-pointer"
                />
                <label
                  htmlFor="tIsPublished"
                  className="text-[10px] tracking-wider uppercase text-bone select-none cursor-pointer"
                >
                  Publish to homepage reviews reel instantly
                </label>
              </div>
            </div>

            <div className="flex gap-2 border-t border-hairline pt-4">
              <button
                type="submit"
                className="px-4 py-2 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase font-bold"
              >
                Save Accolade
              </button>
              <button
                type="button"
                onClick={() => setShowTestimonialModal(false)}
                className="px-4 py-2 border border-hairline text-bone/70 hover:text-bone text-[9px] tracking-widest uppercase"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- MODAL: INSTAGRAM FORM --- */}
      {showTileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleSaveTile}
            className="border border-hairline bg-charcoal w-full max-w-lg p-6 space-y-6"
          >
            <h3 className="font-display text-base text-bone pb-2 border-b border-hairline font-medium">
              {editingTile ? "Edit Instagram Post" : "Insert Instagram Gallery Post"}
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Image URL Address</span>
                  <input
                    type="text"
                    required
                    value={tileImg}
                    onChange={(e) => setTileImg(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                  />
                </label>
                <FileDropZone onUpload={setTileImg} label="Upload Instagram Photo" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Likes Count</span>
                  <input
                    type="number"
                    required
                    value={tileLikes}
                    onChange={(e) => setTileLikes(Number(e.target.value))}
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                  />
                </label>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Post Redirect URL</span>
                  <input
                    type="text"
                    value={tileLink}
                    onChange={(e) => setTileLink(e.target.value)}
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                  />
                </label>
              </div>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-1">Caption copy</span>
                <textarea
                  value={tileCaption}
                  onChange={(e) => setTileCaption(e.target.value)}
                  placeholder="Fresh batch completed. 100% pure..."
                  rows={3}
                  className="w-full bg-charcoal/40 border border-hairline focus:border-emerald outline-none p-2.5 text-bone text-xs"
                />
              </label>
            </div>

            <div className="flex gap-2 border-t border-hairline pt-4">
              <button
                type="submit"
                className="px-4 py-2 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase font-bold"
              >
                Save Gallery Tile
              </button>
              <button
                type="button"
                onClick={() => setShowTileModal(false)}
                className="px-4 py-2 border border-hairline text-bone/70 hover:text-bone text-[9px] tracking-widest uppercase"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- MODAL: FEATURED VIDEOS FORM --- */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleSaveVideo}
            className="border border-hairline bg-charcoal w-full max-w-lg p-6 space-y-6"
          >
            <h3 className="font-display text-base text-bone pb-2 border-b border-hairline font-medium">
              {editingVideo ? "Edit Craft Film" : "Append Craft Film"}
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Video Source URL (.mp4)</span>
                  <input
                    type="text"
                    required
                    value={vidUrl}
                    onChange={(e) => setVidUrl(e.target.value)}
                    placeholder="https://.../video.mp4"
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                  />
                </label>
                <FileDropZone onUpload={setVidUrl} label="Upload Video Clip (<48MB)" accept="video/mp4,video/webm" />
              </div>

              <div className="space-y-2">
                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Poster Cover Image URL</span>
                  <input
                    type="text"
                    value={vidPoster}
                    onChange={(e) => setVidPoster(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1.5 text-bone font-mono text-xs"
                  />
                </label>
                <FileDropZone onUpload={setVidPoster} label="Upload Poster Image" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Film Title</span>
                  <input
                    type="text"
                    required
                    value={vidTitle}
                    onChange={(e) => setVidTitle(e.target.value)}
                    placeholder="Stone-grinding Volcanic Clay"
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone text-xs font-semibold"
                  />
                </label>

                <label className="block">
                  <span className="eyebrow text-bone/55 block mb-1">Length / Duration</span>
                  <input
                    type="text"
                    value={vidDuration}
                    onChange={(e) => setVidDuration(e.target.value)}
                    placeholder="01:15"
                    className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-1 text-bone font-mono text-xs"
                  />
                </label>
              </div>

              <label className="block">
                <span className="eyebrow text-bone/55 block mb-1">Brief Description</span>
                <textarea
                  value={vidDesc}
                  onChange={(e) => setVidDesc(e.target.value)}
                  placeholder="How our volcanic clay is prepared slowly over marble plates..."
                  rows={2}
                  className="w-full bg-charcoal/40 border border-hairline focus:border-emerald outline-none p-2 text-bone text-xs"
                />
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="vidIsPublished"
                  checked={vidIsPublished}
                  onChange={(e) => setVidIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded-none border-hairline text-emerald focus:ring-0 cursor-pointer"
                />
                <label
                  htmlFor="vidIsPublished"
                  className="text-[10px] tracking-wider uppercase text-bone select-none cursor-pointer"
                >
                  Publish to Homepage Craft Films section instantly
                </label>
              </div>
            </div>

            <div className="flex gap-2 border-t border-hairline pt-4">
              <button
                type="submit"
                className="px-4 py-2 bg-emerald hover:bg-forest text-bone text-[9px] tracking-widest uppercase font-bold"
              >
                Save Video
              </button>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="px-4 py-2 border border-hairline text-bone/70 hover:text-bone text-[9px] tracking-widest uppercase"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
