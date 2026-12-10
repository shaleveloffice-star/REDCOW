export const ORDER_URL = "https://orders.deeper.cloud/sowhat.burger";

/** Replace missing, placeholder, or legacy Beecomm destinations while preserving other admin-managed links. */
export function resolveOrderUrl(value?: string | null): string {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && url.hostname !== "orders.beecommcloud.com" && url.hostname !== "example.com" && !url.hostname.endsWith(".example.com")) return url.href;
  } catch { /* No approved destination. */ }
  return ORDER_URL;
}
