import { createFirestoreDocumentStore } from "@/lib/firebase/firestore-store";
import { localAnnouncementPopupStore } from "@/lib/firebase/local-stores";
import { defaultAnnouncementPopupConfig } from "@/data/announcement-popup-defaults";
import { isLegacyBeecommOrderUrl, resolveOrderUrl } from "@/lib/orders";
import type {
  AnnouncementPopupConfig,
  AnnouncementPopupCtaAlign,
  AnnouncementPopupCtaWidth,
  AnnouncementPopupImagePosition,
  AnnouncementPopupTextAlign
} from "@/types/content";

const store = createFirestoreDocumentStore<AnnouncementPopupConfig>(
  "announcementPopup",
  "default",
  localAnnouncementPopupStore
);

const HEX_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function asPosition(value: unknown): AnnouncementPopupImagePosition {
  if (value === "top" || value === "bottom" || value === "none" || value === "background") {
    return value;
  }
  return "none";
}

function asTextAlign(value: unknown): AnnouncementPopupTextAlign {
  if (value === "right" || value === "center" || value === "left") return value;
  return "center";
}

function asCtaAlign(value: unknown): AnnouncementPopupCtaAlign {
  if (value === "start" || value === "center" || value === "end") return value;
  return "center";
}

function asCtaWidth(value: unknown): AnnouncementPopupCtaWidth {
  if (value === "full" || value === "auto") return value;
  return "full";
}

function asNonNegInt(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.floor(n);
}

function asPercent(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function normalizeHexColor(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  const withHash = raw.startsWith("#") ? raw : `#${raw}`;
  if (!HEX_PATTERN.test(withHash)) return fallback;
  return withHash.toLowerCase();
}

export function normalizeAnnouncementPopupConfig(
  input: Partial<AnnouncementPopupConfig> | null | undefined
): AnnouncementPopupConfig {
  const defaults = defaultAnnouncementPopupConfig();
  const raw = input ?? {};
  return {
    enabled: raw.enabled === undefined ? defaults.enabled : Boolean(raw.enabled),
    kicker: String(raw.kicker ?? defaults.kicker).trim(),
    title: String(raw.title ?? defaults.title).trim(),
    body: String(raw.body ?? defaults.body).trim(),
    ctaLabel: String(raw.ctaLabel ?? defaults.ctaLabel).trim() || defaults.ctaLabel,
    ctaHref: (() => {
      const href = String(raw.ctaHref ?? "").trim();
      // Remap stored Beecomm CTAs to Deeper without rewriting other safe links.
      return href && isLegacyBeecommOrderUrl(href) ? resolveOrderUrl(href) : href;
    })(),
    ctaOpenInNewTab: Boolean(raw.ctaOpenInNewTab),
    textAlign: asTextAlign(raw.textAlign),
    ctaAlign: asCtaAlign(raw.ctaAlign),
    ctaWidth: asCtaWidth(raw.ctaWidth),
    backgroundColor: normalizeHexColor(raw.backgroundColor, defaults.backgroundColor),
    backgroundTransparency: asPercent(raw.backgroundTransparency, defaults.backgroundTransparency),
    overlayColor: normalizeHexColor(raw.overlayColor, defaults.overlayColor),
    overlayTransparency: asPercent(raw.overlayTransparency, defaults.overlayTransparency),
    textColor: normalizeHexColor(raw.textColor, defaults.textColor),
    mutedTextColor: normalizeHexColor(raw.mutedTextColor, defaults.mutedTextColor),
    borderColor: normalizeHexColor(raw.borderColor, defaults.borderColor),
    ctaBackgroundColor: normalizeHexColor(raw.ctaBackgroundColor, defaults.ctaBackgroundColor),
    ctaTextColor: normalizeHexColor(raw.ctaTextColor, defaults.ctaTextColor),
    imageUrl: String(raw.imageUrl ?? "").trim(),
    imageAlt: String(raw.imageAlt ?? "").trim(),
    imagePosition: asPosition(raw.imagePosition),
    imageTransparency: asPercent(raw.imageTransparency, defaults.imageTransparency),
    delaySeconds: asNonNegInt(raw.delaySeconds, defaults.delaySeconds),
    dismissDays: asNonNegInt(raw.dismissDays, defaults.dismissDays),
    version: String(raw.version ?? defaults.version).trim() || defaults.version,
    updatedAt:
      typeof raw.updatedAt === "string" && raw.updatedAt.trim()
        ? raw.updatedAt
        : defaults.updatedAt
  };
}

export async function getAnnouncementPopupConfig(): Promise<AnnouncementPopupConfig> {
  try {
    return normalizeAnnouncementPopupConfig(await store.get());
  } catch (error) {
    console.error("[announcement-popup] read failed", error);
    return defaultAnnouncementPopupConfig();
  }
}

export async function saveAnnouncementPopupConfig(
  input: Partial<AnnouncementPopupConfig>
): Promise<AnnouncementPopupConfig> {
  const payload = normalizeAnnouncementPopupConfig({
    ...input,
    updatedAt: new Date().toISOString()
  });
  return store.save(payload);
}
