import type { Metadata } from "next";

import { BURGER_RAANANA_COPY } from "@/components/features/burger-raanana/burger-raanana-copy";
import { BurgerRaananaView } from "@/components/features/burger-raanana/burger-raanana-view";
import { SiteFooter } from "@/components/layout/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
import { BUSINESS, branchAddress, getBusinessHoursText, usesDefaultBranchHours } from "@/data/business";
import { BURGER_RAANANA_HERO_IMAGE } from "@/data/site-images.registry";
import { getLocalizedMessages } from "@/i18n/get-localized-messages";
import { getServerLocale } from "@/i18n/get-locale";
import {
  getCachedActiveOrderLinks,
  getCachedBranches,
  getCachedDeliveryZones,
  getCachedHomepageMenu,
  getCachedSiteImagesMap
} from "@/lib/cache/cached-data";
import { resolveSiteImageUrl } from "@/lib/site-image-url";
import type { SiteImagesMap } from "@/types/site-images";
import { ORDER_URL, resolveOrderUrl } from "@/lib/orders";
import { buildPageMetadata } from "@/lib/seo";
import { getValidFaqItems } from "@/lib/seo/faq-utils";
import {
  buildFaqPageJsonLd,
  buildRestaurantJsonLd,
  buildStaticPageBreadcrumbJsonLd
} from "@/lib/seo/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = BURGER_RAANANA_COPY[locale];
  const siteImages = await getCachedSiteImagesMap().catch(() => ({} as SiteImagesMap));
  return buildPageMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: "/burger-raanana",
    image: resolveSiteImageUrl(siteImages, "burger-raanana-hero", BURGER_RAANANA_HERO_IMAGE),
    imageAlt: copy.heroImageAlt,
    locale
  });
}

export default async function BurgerRaananaPage() {
  const locale = await getServerLocale();
  const copy = BURGER_RAANANA_COPY[locale];
  const messages = await getLocalizedMessages(locale);

  const [branches, orderLinks, menuItems, deliveryZones, siteImages] = await Promise.all([
    getCachedBranches().catch(() => []),
    getCachedActiveOrderLinks().catch(() => []),
    getCachedHomepageMenu().catch(() => []),
    getCachedDeliveryZones().catch(() => null),
    getCachedSiteImagesMap().catch(() => ({} as SiteImagesMap))
  ]);

  const branch = branches[0];
  const phone = branch?.phone?.trim() || BUSINESS.phone;
  const orderLink = orderLinks.find((link) => link.type === "delivery" || link.type === "marketplace");
  const orderUrl = resolveOrderUrl(orderLink?.url ?? ORDER_URL);

  const zones =
    deliveryZones && deliveryZones.zones.length > 0 ? deliveryZones.zones : messages.locations.deliveryZones;
  const zonesNote = deliveryZones?.note?.trim() || messages.locations.deliveryZonesNote;
  const hours =
    !usesDefaultBranchHours(branch) && branch?.openingHours?.trim()
      ? branch.openingHours.trim()
      : getBusinessHoursText(locale);

  const faq = copy.faq({
    address: branchAddress(branch, locale),
    hours,
    phone,
    zonesNote
  });
  const faqJsonLd = buildFaqPageJsonLd(getValidFaqItems(faq.items));

  return (
    <>
      <JsonLd
        data={buildStaticPageBreadcrumbJsonLd({
          pageName: copy.breadcrumb,
          pagePath: "/burger-raanana",
          locale,
          messages
        })}
      />
      <JsonLd data={buildRestaurantJsonLd(branch)} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      {/* Full-bleed hero: the view clears the fixed header itself. */}
      <main id="main-content" style={{ paddingTop: 0 }}>
        <BurgerRaananaView
          locale={locale}
          messages={messages}
          copy={copy}
          siteImages={siteImages}
          faq={faq}
          branch={branch}
          orderUrl={orderUrl}
          phone={phone}
          menuItems={menuItems}
          deliveryZones={zones}
          deliveryZonesNote={zonesNote}
        />
      </main>
      <SiteFooter />
    </>
  );
}
