/**
 * Centralized Application Constants
 * Non-secret configuration defaults and env-configurable metadata.
 */

export interface IndianState {
  code: string;
  name: string;
}

export const INDIAN_STATES: IndianState[] = [
  { code: "AN", name: "Andaman and Nicobar Islands" },
  { code: "AP", name: "Andhra Pradesh" },
  { code: "AR", name: "Arunachal Pradesh" },
  { code: "AS", name: "Assam" },
  { code: "BR", name: "Bihar" },
  { code: "CH", name: "Chandigarh" },
  { code: "CG", name: "Chhattisgarh" },
  { code: "DN", name: "Dadra and Nagar Haveli and Daman and Diu" },
  { code: "DL", name: "Delhi" },
  { code: "GA", name: "Goa" },
  { code: "GJ", name: "Gujarat" },
  { code: "HR", name: "Haryana" },
  { code: "HP", name: "Himachal Pradesh" },
  { code: "JK", name: "Jammu and Kashmir" },
  { code: "JH", name: "Jharkhand" },
  { code: "KA", name: "Karnataka" },
  { code: "KL", name: "Kerala" },
  { code: "LA", name: "Ladakh" },
  { code: "LD", name: "Lakshadweep" },
  { code: "MP", name: "Madhya Pradesh" },
  { code: "MH", name: "Maharashtra" },
  { code: "MN", name: "Manipur" },
  { code: "ML", name: "Meghalaya" },
  { code: "MZ", name: "Mizoram" },
  { code: "NL", name: "Nagaland" },
  { code: "OD", name: "Odisha" },
  { code: "PY", name: "Puducherry" },
  { code: "PB", name: "Punjab" },
  { code: "RJ", name: "Rajasthan" },
  { code: "SK", name: "Sikkim" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "TS", name: "Telangana" },
  { code: "TR", name: "Tripura" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "UK", name: "Uttarakhand" },
  { code: "WB", name: "West Bengal" },
];

export const STATES = INDIAN_STATES;

export const TAX_RATES = {
  GST: 0.18,
  CGST_SPLIT: 0.09,
  SGST_SPLIT: 0.09,
} as const;

export const SHIPPING_RATES = {
  FREE_THRESHOLD: 0,
  STANDARD: 0,
  EXPRESS: 0,
} as const;

export const ADMIN_EMAIL = "root.truly@gmail.com" as const;

const env = (key: string, fallback = ""): string => {
  const viteVal =
    typeof import.meta !== "undefined"
      ? (import.meta.env as Record<string, string | undefined> | undefined)?.[key]
      : undefined;
  const nodeVal = typeof process !== "undefined" ? process.env?.[key] : undefined;
  return (viteVal || nodeVal || fallback).trim();
};

export const COMPANY_DETAILS = {
  brandName: env("VITE_BRAND_NAME", "Root"),
  legalName: env("VITE_COMPANY_LEGAL_NAME", "Root — Truly Natural"),
  tagline: "Pure. Gentle. Honest. Truly Natural.",
  gstin: env("VITE_COMPANY_GSTIN", ""),
  facilityName: env("VITE_FACILITY_NAME", "The Root Headquarter"),
  facilityAddress: env(
    "VITE_FACILITY_ADDRESS",
    "The Root Headquarter — Katra Gulab Singh, Pratapgarh, UP, India, 230402",
  ),
  facilityCity: env("VITE_FACILITY_CITY", "Pratapgarh, UP, India"),
  supportEmail: env("VITE_SUPPORT_EMAIL", ADMIN_EMAIL),
  supportPhone: env("VITE_SUPPORT_PHONE", ""),
  instagramHandle: env("VITE_INSTAGRAM_HANDLE", "@trulyroot"),
  instagramUrl: env("VITE_INSTAGRAM_URL", "https://instagram.com"),
  defaultCarrier: env("VITE_DEFAULT_CARRIER", "Standard Courier"),
  origin: "The Root Headquarter — Katra Gulab Singh, Pratapgarh, UP, India, 230402",
} as const;

export const STORAGE_KEYS = {
  CART: "root-cart",
  WISHLIST: "root-wishlist",
  GUEST_ADDRESS: "root-guest-address",
  AUTH_TOKEN: "root_auth_token",
  ADMIN_SETTINGS: "root-admin-contact-settings",
  SECTION_VISIBILITY: "root-admin-section-visibility",
  HOMEPAGE_MEDIA: "root-admin-homepage-media",
} as const;
