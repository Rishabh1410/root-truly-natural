/** Validate and normalize a courier tracking URL so only safe http(s) links are rendered. */
export function normalizeTrackingUrl(raw?: string | null): string {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return "";
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?|#)/i.test(trimmed)
      ? `https://${trimmed}`
      : "";

  if (!withProtocol) return "";

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}
