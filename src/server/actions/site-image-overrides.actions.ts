"use server";

import { validateVideoTrim } from "@/lib/video-trim";
import { revalidatePath, updateTag } from "next/cache";

import {
  formatAdminImageSpec,
  getAdminImageSpec,
  getAdminMobileImageSpec,
  type AdminImageSpec
} from "@/data/admin-image-specs";
import {
  BURGER_RAANANA_IMAGE_GROUPS,
  HOME_PAGE_SITE_IMAGE_GROUPS
} from "@/data/site-images.registry";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { CACHE_TAGS } from "@/lib/cache/cached-data";
import {
  DEFAULT_SITE_IMAGE_FOCUS,
  normalizeSiteImageFocus,
  type SiteImageFocus
} from "@/lib/site-image-focus";
import { normalizeOverlayColor, normalizeOverlayOpacity } from "@/lib/site-image-overlay";
import { normalizeSiteImageZoom } from "@/lib/site-image-zoom";
import {
  clearSiteImageOverride,
  listSiteImageOverrides,
  upsertSiteImageOverride
} from "@/services/site-image-overrides.service";
import type { SiteImageGroup, SiteImageOverride } from "@/types/site-images";

export type HomePageSiteImageAdminItem = {
  id: string;
  label: string;
  location: string;
  defaultImageUrl: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  currentImageUrl: string;
  isOverridden: boolean;
  /** Deleted from the gallery: the section renders without an image until a new one is saved. */
  isHidden: boolean;
  /** The section uses one image on every screen size (no separate mobile version). */
  singleImage: boolean;
  overlayColor: string;
  overlayOpacity: number;
  imageZoom: number;
  videoStart: number;
  videoEnd: number | null;
  imageFocusDesktop: SiteImageFocus;
  imageFocusMobile: SiteImageFocus;
  spec: AdminImageSpec;
  mobileSpec: AdminImageSpec;
  recommendedSizeLabel: string;
  recommendedMobileSizeLabel: string;
};

export type HomePageSiteImageAdminGroup = {
  title: string;
  items: HomePageSiteImageAdminItem[];
};

function revalidateSiteImages() {
  updateTag(CACHE_TAGS.siteImages);
  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  revalidatePath("/burger-raanana");
  revalidatePath("/admin/pages/burger-raanana");
}

async function requireAdminOrThrow() {
  try {
    await requireAdmin();
  } catch {
    throw new Error("אין הרשאת אדמין. התחברו מחדש ל־/admin/login");
  }
}

function buildSiteImageAdminGroups(
  catalogGroups: SiteImageGroup[],
  overrides: SiteImageOverride[]
): HomePageSiteImageAdminGroup[] {
  const overrideById = new Map(overrides.map((entry) => [entry.id, entry]));

  return catalogGroups.map((group) => ({
    title: group.title,
    items: group.items.map((catalogItem) => {
      const override = overrideById.get(catalogItem.id);
      const desktopImageUrl = override?.imageUrl?.trim() || "";
      const mobileImageUrl = override?.mobileImageUrl?.trim() || "";
      const spec = getAdminImageSpec(catalogItem.id);
      const mobileSpec = getAdminMobileImageSpec(catalogItem.id);

      return {
        id: catalogItem.id,
        label: catalogItem.label,
        location: catalogItem.location,
        defaultImageUrl: catalogItem.defaultImageUrl,
        desktopImageUrl,
        mobileImageUrl,
        currentImageUrl: desktopImageUrl || mobileImageUrl || catalogItem.defaultImageUrl,
        isOverridden: Boolean(desktopImageUrl || mobileImageUrl),
        isHidden: Boolean(override?.hidden),
        singleImage: catalogItem.id.startsWith("atmosphere-"),
        overlayColor: normalizeOverlayColor(override?.overlayColor),
        overlayOpacity: normalizeOverlayOpacity(override?.overlayOpacity),
        videoStart: override?.videoStart ?? 0,
        videoEnd: override?.videoEnd ?? null,
        imageZoom: normalizeSiteImageZoom(override?.imageZoom),
        imageFocusDesktop: normalizeSiteImageFocus(override?.imageFocusDesktop),
        imageFocusMobile: normalizeSiteImageFocus(
          override?.imageFocusMobile ?? override?.imageFocusDesktop
        ),
        spec,
        mobileSpec,
        recommendedSizeLabel: formatAdminImageSpec(spec),
        recommendedMobileSizeLabel: formatAdminImageSpec(mobileSpec)
      };
    })
  }));
}

export async function getHomePageSiteImagesAdminData(): Promise<HomePageSiteImageAdminGroup[]> {
  await requireAdminOrThrow();
  const overrides = await listSiteImageOverrides();
  return buildSiteImageAdminGroups(HOME_PAGE_SITE_IMAGE_GROUPS, overrides);
}

export async function getBurgerRaananaSiteImagesAdminData(): Promise<HomePageSiteImageAdminGroup[]> {
  await requireAdminOrThrow();
  const overrides = await listSiteImageOverrides();
  return buildSiteImageAdminGroups(BURGER_RAANANA_IMAGE_GROUPS, overrides);
}

export async function saveSiteImageOverrideAction(input: {
  id: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  imageZoom?: number;
  videoStart?: number;
  videoEnd?: number | null;
  imageFocusDesktop?: SiteImageFocus;
  imageFocusMobile?: SiteImageFocus;
}): Promise<{ ok: true; updatedAt: string }> {
  await requireAdminOrThrow();

  const imageUrl = input.imageUrl?.trim() ?? "";
  const mobileImageUrl = input.mobileImageUrl?.trim() ?? "";
  const overlayOpacity = normalizeOverlayOpacity(input.overlayOpacity);
  const imageZoom = normalizeSiteImageZoom(input.imageZoom);
  const imageFocusDesktop = normalizeSiteImageFocus(
    input.imageFocusDesktop ?? DEFAULT_SITE_IMAGE_FOCUS
  );
  const imageFocusMobile = normalizeSiteImageFocus(
    input.imageFocusMobile ?? imageFocusDesktop
  );
  const focusIsDefault =
    imageFocusDesktop.x === 50 &&
    imageFocusDesktop.y === 50 &&
    imageFocusMobile.x === 50 &&
    imageFocusMobile.y === 50;
  if (
    !imageUrl &&
    !mobileImageUrl &&
    overlayOpacity === 0 &&
    imageZoom === 1 &&
    focusIsDefault
  ) {
    throw new Error("נדרשת לפחות תמונה אחת - מסך רחב או מובייל");
  }

  const trim = validateVideoTrim(input.videoStart ?? 0, input.videoEnd ?? null);
  const saved = await upsertSiteImageOverride({
    videoStart: trim.start,
    videoEnd: trim.end,
    id: input.id.trim(),
    imageUrl,
    mobileImageUrl,
    ...(imageUrl || mobileImageUrl ? { hidden: false } : {}),
    overlayColor: normalizeOverlayColor(input.overlayColor),
    overlayOpacity,
    imageZoom,
    imageFocusDesktop,
    imageFocusMobile
  });

  revalidateSiteImages();
  return { ok: true, updatedAt: saved.updatedAt };
}

export async function resetSiteImageOverrideAction(
  id: string
): Promise<{ ok: true }> {
  await requireAdminOrThrow();

  await clearSiteImageOverride(id.trim());
  revalidateSiteImages();
  return { ok: true };
}
