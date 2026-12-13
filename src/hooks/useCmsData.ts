import { useEffect, useState } from "react";
import {
  adminService,
  DEFAULT_HOMEPAGE_COPY,
  DEFAULT_HOMEPAGE_MEDIA,
  DEFAULT_REEL,
  DEFAULT_SHIPPING_CONFIG,
} from "@/services/adminService";
import {
  FeaturedReel,
  FeaturedVideo,
  HomepageCopy,
  HomepageMedia,
  InstagramConfig,
  InstagramTile,
  ShippingConfig,
  Testimonial,
} from "@/types";

/**
 * Shared SSR-safe hook factory that reads initial defaults for hydration and immediately
 * stays synchronized with Supabase CMS hydration + live Admin edits across the storefront.
 */
function useSyncedCmsSlice<T>(
  initialDefault: T,
  getter: () => T,
  eventName: string,
): T {
  const [value, setValue] = useState<T>(initialDefault);

  useEffect(() => {
    setValue(getter());

    const handleUpdate = () => setValue(getter());
    window.addEventListener(eventName, handleUpdate);
    window.addEventListener("root-cms-change", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener(eventName, handleUpdate);
      window.removeEventListener("root-cms-change", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [eventName]);

  return value;
}

export function useHomepageMedia(): HomepageMedia {
  return useSyncedCmsSlice(
    DEFAULT_HOMEPAGE_MEDIA,
    () => adminService.getHomepageMedia(),
    "root-homepage-media-change",
  );
}

export function useFeaturedReel(): FeaturedReel {
  return useSyncedCmsSlice(
    DEFAULT_REEL,
    () => adminService.getFeaturedReel(),
    "root-reel-change",
  );
}

export function useFeaturedVideos(): FeaturedVideo[] {
  return useSyncedCmsSlice<FeaturedVideo[]>(
    [],
    () => adminService.getFeaturedVideos().filter((v) => v.isPublished),
    "root-videos-change",
  );
}

export function useInstagramTiles(): InstagramTile[] {
  return useSyncedCmsSlice<InstagramTile[]>(
    [],
    () => adminService.getInstagramTiles(),
    "root-instagram-change",
  );
}

export function useInstagramConfig(): InstagramConfig {
  return useSyncedCmsSlice<InstagramConfig>(
    { useApi: false, username: "trulyroot" },
    () => adminService.getInstagramConfig(),
    "root-instagram-config-change",
  );
}

export function useTestimonials(): Testimonial[] {
  return useSyncedCmsSlice<Testimonial[]>(
    [],
    () => adminService.getTestimonials().filter((t) => t.isPublished),
    "root-testimonials-change",
  );
}

export function useHomepageCopy(): HomepageCopy {
  return useSyncedCmsSlice<HomepageCopy>(
    DEFAULT_HOMEPAGE_COPY,
    () => adminService.getHomepageCopy(),
    "root-homepage-copy-change",
  );
}

export function useShippingConfig(): ShippingConfig {
  return useSyncedCmsSlice<ShippingConfig>(
    DEFAULT_SHIPPING_CONFIG,
    () => adminService.getShippingConfig(),
    "root-shipping-change",
  );
}
