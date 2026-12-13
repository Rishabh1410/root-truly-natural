import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { adminService } from "@/services/adminService";
import { SaleConfig } from "@/types";

export function SaleBanner() {
  const [mounted, setMounted] = useState(false);
  const [config, setConfig] = useState<SaleConfig>({ enabled: false, bannerText: "" });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setMounted(true);
    setConfig(adminService.getSaleConfig());
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<SaleConfig>).detail;
      if (detail) {
        setConfig(detail);
        setDismissed(false);
      } else {
        setConfig(adminService.getSaleConfig());
      }
    };
    window.addEventListener("root-sale-change", handler);
    return () => window.removeEventListener("root-sale-change", handler);
  }, []);

  if (!mounted || !config.enabled || !config.bannerText?.trim() || dismissed) {
    return null;
  }

  return (
    <div className="bg-forest/90 border-b border-emerald/40 text-bone pl-4 pr-11 sm:px-12 py-2.5 text-center relative">
      <div className="mx-auto max-w-[1400px] flex items-center justify-center gap-x-3 gap-y-1 flex-wrap text-[10px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.2em] uppercase leading-snug">
        <span>{config.bannerText}</span>
        {config.ctaText && (
          <Link
            to={(config.ctaLink as "/shop") || "/shop"}
            className="underline underline-offset-4 text-emerald-200 hover:text-bone font-medium"
          >
            {config.ctaText} →
          </Link>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => setDismissed(true)}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-bone/60 hover:text-bone text-sm min-w-[36px] min-h-[36px] flex items-center justify-center"
      >
        ×
      </button>
    </div>
  );
}
