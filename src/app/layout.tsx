import type { Metadata, Viewport } from "next";
import { BUSINESS } from "@/data/business";
import { Archivo_Black, Assistant, Oswald } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import "./homepage-ds.css";
import "./site-faq.css";
import "./locations-page.css";
import "./menu-page.css";
import "./menu-item-detail.css";

import { CookiePreferences } from "@/components/analytics/cookie-preferences";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { SiteStatistics } from "@/components/analytics/site-statistics";
import { A11yBootScript } from "@/components/layout/a11y-boot-script";
import { AccessibilityWidget } from "@/components/layout/accessibility-widget";
import { IntroLoader } from "@/components/layout/intro-loader";
import { SiteChrome } from "@/components/layout/site-chrome";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { SkipToContent } from "@/components/layout/skip-to-content";
import { JsonLd } from "@/components/seo/json-ld";
import { getDirection } from "@/i18n/config";
import { getServerLocale } from "@/i18n/get-locale";
import { getAboutPageEnabled, getCachedActiveOrderLinks, getCachedMagazineStories, getCachedAnnouncementPopup, getRecommendationsForDisplay, getSiteNavForDisplay } from "@/lib/cache/cached-data";
import { resolveStorySlug } from "@/lib/stories/story-slug";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo/json-ld";
import { DEFAULT_OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { MagazineNavStory } from "@/components/layout/site-navbar";
import { defaultAnnouncementPopupConfig } from "@/data/announcement-popup-defaults";

const assistant = Assistant({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-assistant",
  display: "swap"
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap"
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-oswald",
  display: "swap"
});

const DEFAULT_DESCRIPTION =
  "מסעדת המבורגרים SO WHAT ברעננה - המבורגרים על הפלנצ׳ה, אווירה וטעם מדויק.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: `המבורגר ברעננה | ${BUSINESS.name}`,
    description: DEFAULT_DESCRIPTION,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icons/icon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/icon.png", sizes: "512x512", type: "image/png" }
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: ["/favicon.ico"]
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      title: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      images: [{ url: DEFAULT_OG_IMAGE, alt: SITE_NAME }]
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      images: [DEFAULT_OG_IMAGE]
    }
  };
}

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();
  const [orderLinks, brandStories, announcementPopup, aboutEnabled, recommendations, siteNav] = await Promise.all([
    getCachedActiveOrderLinks(),
    getCachedMagazineStories(locale).catch(() => []),
    getCachedAnnouncementPopup().catch(() => defaultAnnouncementPopupConfig()),
    getAboutPageEnabled(),
    getRecommendationsForDisplay(),
    getSiteNavForDisplay()
  ]);
  const dir = getDirection(locale);
  const magazineStories: MagazineNavStory[] = brandStories
    .filter((story) => story.title.trim().length > 0)
    .map((story) => ({
      title: story.title.trim(),
      slug: resolveStorySlug(story)
    }));

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className={`${assistant.variable} ${archivoBlack.variable} ${oswald.variable} ${assistant.className}`} suppressHydrationWarning>
        <div data-nosnippet style={{ display: "contents" }}>
          <IntroLoader fontFamily={oswald.style.fontFamily} />
        </div>
        <A11yBootScript />
        <LocaleProvider initialLocale={locale}>
          <JsonLd data={buildOrganizationJsonLd()} />
          <JsonLd data={buildWebSiteJsonLd()} />
          <div data-nosnippet style={{ display: "contents" }}>
            <SkipToContent />
          </div>
          <SiteChrome
            orderLinks={orderLinks}
            magazineStories={magazineStories}
            announcementPopup={announcementPopup}
            aboutEnabled={aboutEnabled}
            recommendationsEnabled={recommendations.enabled}
            navItemIds={siteNav.itemIds}
          >
            {children}
          </SiteChrome>
          <div data-nosnippet style={{ display: "contents" }}>
            <AccessibilityWidget />
            <Suspense fallback={null}>
              <CookiePreferences />
              <GoogleAnalytics />
              <SiteStatistics />
            </Suspense>
          </div>
        </LocaleProvider>
      </body>
    </html>
  );
}
