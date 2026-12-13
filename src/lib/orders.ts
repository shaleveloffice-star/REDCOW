export const ORDER_URL = "https://orders.deeper.cloud/sowhat.burger";

const LEGACY_BEECOMM_ORDER_HOST = "orders.beecommcloud.com";

/** True when the URL is a legacy Beecomm ordering destination. */
export function isLegacyBeecommOrderUrl(value?: string | null): boolean {
  try {
    const url = new URL(String(value ?? "").trim());
    return url.protocol === "https:" && url.hostname === LEGACY_BEECOMM_ORDER_HOST;
  } catch {
    return false;
  }
}

/**
 * Resolve an ordering destination for CTAs.
 * Replaces missing, placeholder, or legacy Beecomm URLs with Deeper while preserving
 * other admin-managed https links.
 */
export function resolveOrderUrl(value?: string | null): string {
  try {
    const url = new URL(value ?? "");
    if (
      url.protocol === "https:" &&
      url.hostname !== LEGACY_BEECOMM_ORDER_HOST &&
      url.hostname !== "example.com" &&
      !url.hostname.endsWith(".example.com")
    ) {
      return url.href;
    }
  } catch {
    /* No approved destination. */
  }
  return ORDER_URL;
}

/** Rewrite legacy Beecomm order URLs embedded in CMS/markdown copy to Deeper. */
export function rewriteLegacyBeecommUrlsInText(text: string): string {
  if (!text || !/orders\.beecommcloud\.com/i.test(text)) return text;
  return text.replace(
    /https:\/\/orders\.beecommcloud\.com[^\s)\]"'<>]*/gi,
    ORDER_URL
  );
}
