import { cache } from "react";
import { unstable_cache } from "next/cache";

import { CACHE_REVALIDATE_SECONDS } from "@/lib/constants";
import { DEFAULT_MENU_HERO } from "@/lib/menu/menu-hero-config";
import { DEFAULT_PAGE_VISIBILITY } from "@/lib/pages/page-visibility";
import { DEFAULT_RECOMMENDATIONS_CONFIG } from "@/lib/recommendations/recommendations-config";
import { getMenuHeroConfig } from "@/repositories/menu-hero.repository";
import { getMenuIngredients } from "@/repositories/menu-ingredients.repository";
import { getPageVisibility } from "@/repositories/page-visibility.repository";
import { getRecommendationsConfig } from "@/repositories/recommendations.repository";
import {
  getHomepageMenuShowcase,
  getMenuForDisplay,
  getMenuItemBySlugForDisplay,
  getMenuCategoryBySlugForDisplay,
  getMenuItemForDisplay,
  listMenuCategories
} from "@/services/menu.service";
import { getSettings, listOrderLinks } from "@/services/settings.service";
import { resolveStaticSiteImagesMap } from "@/services/site-images-resolver.service";
import { getBrandStoryBySlug, listBrandStories } from "@/services/stories.service";
import { localizeBrandStories, localizeBrandStory } from "@/lib/translation/localize-stories";
import { normalizeStorySlug } from "@/lib/stories/story-slug";
import type { Locale } from "@/i18n/config";

export const CACHE_TAGS = {
  settings: "settings",
  orderLinksActive: "order-links-active",
  siteImages: "site-images",
  homepageMenu: "homepage-menu",
  menuCategories: "menu-categories",
  menuDisplay: "menu-display",
  menuHero: "menu-hero",
  menuIngredients: "menu-ingredients",
  pageVisibility: "page-visibility",
  recommendations: "recommendations",
  seoContent: "seo-content",
  brandStories: "brand-stories",
  announcementPopup: "announcement-popup",
  deliveryZones: "delivery-zones",
  siteNav: "site-nav",
  branches: "branches"
} as const;

export const getCachedMenuHero = unstable_cache(
  () => getMenuHeroConfig(),
  [CACHE_TAGS.menuHero, "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.menuHero] }
);

// Keep the menu available during a CMS read failure; do not cache the fallback.
export const getCachedPageVisibility = unstable_cache(
  () => getPageVisibility(),
  [CACHE_TAGS.pageVisibility, "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.pageVisibility] }
);

export const getCachedRecommendations = unstable_cache(
  () => getRecommendationsConfig(),
  [CACHE_TAGS.recommendations, "sowhat-tiktok-player-v3"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.recommendations] }
);

export async function getRecommendationsForDisplay() {
  try {
    return await getCachedRecommendations();
  } catch (error) {
    console.error("[recommendations] read failed", error);
    return { ...DEFAULT_RECOMMENDATIONS_CONFIG, items: [] };
  }
}

export async function getAboutPageEnabled() {
  try {
    return (await getCachedPageVisibility()).aboutEnabled;
  } catch (error) {
    console.error("[page-visibility] read failed", error);
    return DEFAULT_PAGE_VISIBILITY.aboutEnabled;
  }
}

export const getCachedMenuIngredients = unstable_cache(
  () => getMenuIngredients(),
  [CACHE_TAGS.menuIngredients, "v1"],
  { revalidate: CACHE_REVALIDATE_SECONDS.menu, tags: [CACHE_TAGS.menuIngredients] }
);

/** A failed ingredients read must not break the dish page. */
export async function getMenuIngredientsForDisplay() {
  try {
    return await getCachedMenuIngredients();
  } catch (error) {
    console.error("[menu-ingredients] read failed", error);
    return [];
  }
}

export async function getMenuHeroForDisplay() {
  try {
    return await getCachedMenuHero();
  } catch (error) {
    console.error("[menu-hero] read failed", error);
    return { ...DEFAULT_MENU_HERO };
  }
}

export const getCachedSettings = unstable_cache(
  () => getSettings(),
  [CACHE_TAGS.settings, "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.settings] }
);

export const getCachedActiveOrderLinks = unstable_cache(
  () => listOrderLinks({ activeOnly: true }),
  [CACHE_TAGS.orderLinksActive, "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.orderLinksActive] }
);

export const getCachedSiteImagesMap = unstable_cache(
  () => resolveStaticSiteImagesMap(),
  [CACHE_TAGS.siteImages, "video-trim-v1"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.siteImages] }
);

export const getCachedHomepageMenu = unstable_cache(
  () => getHomepageMenuShowcase(),
  [CACHE_TAGS.homepageMenu, "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.menu, tags: [CACHE_TAGS.homepageMenu] }
);

export const getCachedMenuCategories = unstable_cache(
  () => listMenuCategories({ activeOnly: true }),
  [CACHE_TAGS.menuCategories, "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.menu, tags: [CACHE_TAGS.menuCategories] }
);

export const getCachedMenuForDisplay = unstable_cache(
  () => getMenuForDisplay(),
  [CACHE_TAGS.menuDisplay, "sowhat-compliance-v2"],
  {
    revalidate: CACHE_REVALIDATE_SECONDS.menu,
    tags: [CACHE_TAGS.menuDisplay, CACHE_TAGS.menuCategories, CACHE_TAGS.homepageMenu]
  }
);

// Per-request deduplication keeps publication and 404 decisions fresh.
export const getCachedMenuItemById = cache(getMenuItemForDisplay);
export const getCachedMenuItemBySlug = cache(getMenuItemBySlugForDisplay);
export const getCachedMenuCategoryBySlug = cache(getMenuCategoryBySlugForDisplay);

export function getCachedResolvedSeoPageContent(locale: string, pageId: string) {
  return unstable_cache(
    async () => {
      const { getResolvedSeoPageContent } = await import("@/services/seo-content.service");
      const { LOCALES } = await import("@/i18n/config");
      const resolvedLocale = LOCALES.includes(locale as (typeof LOCALES)[number])
        ? (locale as (typeof LOCALES)[number])
        : "he";
      return getResolvedSeoPageContent(resolvedLocale, pageId as import("@/types/seo-content").SeoPageId);
    },
    // menu-intent-slug-v1: bust stale menu category SEO after slug-based intent fix
    // smash-story-v1: resolved content gained `smashStory`; older cache entries lack it
    [
      CACHE_TAGS.seoContent,
      locale,
      pageId,
      pageId === "menu" ? "menu-intent-slug-v1" : "v0",
      "sowhat-compliance-v2",
      "grinding-story-v1",
      "deeper-order-urls-v2"
    ],
    {
      revalidate: CACHE_REVALIDATE_SECONDS.slow,
      tags: [CACHE_TAGS.seoContent]
    }
  )();
}

export const getCachedBrandStories = unstable_cache(
  async (locale: Locale) => {
    const stories = await listBrandStories({ activeOnly: true });
    return localizeBrandStories(stories, locale);
  },
  [CACHE_TAGS.brandStories, "list", "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.brandStories] }
);

export async function getCachedMagazineStories(locale: Locale) {
  return unstable_cache(
    async () => {
      const stories = await listBrandStories({ activeOnly: true, magazineOnly: true });
      return localizeBrandStories(stories, locale);
    },
    [CACHE_TAGS.brandStories, "magazine", locale, "sowhat-compliance-v2"],
    { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.brandStories] }
  )();
}

export const getCachedBrandStoryBySlug = cache(async (slug: string, locale: Locale) => {
  const story = await getBrandStoryBySlug(normalizeStorySlug(slug), { activeOnly: true });
  if (!story) return null;
  const { enrichBrandStoryContentLinks } = await import("@/lib/content/internal-content-links");
  return localizeBrandStory(enrichBrandStoryContentLinks(story), locale);
});

export const getCachedAnnouncementPopup = unstable_cache(
  async () => {
    const { getAnnouncementPopup } = await import("@/services/announcement-popup.service");
    return getAnnouncementPopup();
  },
  [CACHE_TAGS.announcementPopup, "v2-deeper", "sowhat-compliance-v2"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.announcementPopup] }
);

export const getCachedDeliveryZones = unstable_cache(
  async () => {
    const { getDeliveryZones } = await import("@/services/delivery-zones.service");
    return getDeliveryZones();
  },
  [CACHE_TAGS.deliveryZones, "v1"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.deliveryZones] }
);

export const getCachedSiteNav = unstable_cache(
  async () => {
    const { getSiteNav } = await import("@/services/site-nav.service");
    return getSiteNav();
  },
  [CACHE_TAGS.siteNav, "v1"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.siteNav] }
);

export async function getSiteNavForDisplay() {
  try {
    return await getCachedSiteNav();
  } catch (error) {
    console.error("[site-nav] read failed", error);
    const { defaultSiteNavConfig } = await import("@/data/site-nav-defaults");
    return defaultSiteNavConfig();
  }
}

export const getCachedBranches = unstable_cache(
  async () => {
    const { listBranches } = await import("@/services/branches.service");
    return listBranches({ activeOnly: true });
  },
  [CACHE_TAGS.branches, "active-v1"],
  { revalidate: CACHE_REVALIDATE_SECONDS.slow, tags: [CACHE_TAGS.branches] }
);
