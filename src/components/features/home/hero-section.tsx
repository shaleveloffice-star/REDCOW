"use client";

import Image from "next/image";
import { Bebas_Neue } from "next/font/google";

import { useLocale, useTranslations } from "@/components/providers/locale-provider";
import { ResponsiveSiteImage } from "@/components/shared/responsive-site-image";
import { SiteImageOverlay } from "@/components/shared/site-image-overlay";
import type { SiteImageOverlay as SiteImageOverlayValue } from "@/lib/site-image-overlay";
import { AutoplayVideo } from "@/components/shared/autoplay-video";
import { isVideoMediaUrl } from "@/lib/menu-media";
import { canOptimizeSiteImage } from "@/lib/site-image-url";
import { HOME_HERO_IMAGE } from "@/data/site-images.registry";
import { HERO_IMAGE_VERSION } from "@/data/site-image-versions";
import { DECORATIVE_IMAGE_ALT } from "@/lib/image-alt";
import { menuImageMediaStyle } from "@/lib/menu/image-zoom";
import type { SiteImageFocus } from "@/lib/site-image-focus";
import { MOBILE_HERO, resolveHeroVideo } from "@/lib/hero-video";

const heroFont = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hero-display",
  display: "swap"
});

/** Single hero asset — used on mobile and desktop (responsive CSS handles layout). */
export const HERO_BURGER_IMAGE = `${HOME_HERO_IMAGE}?v=${HERO_IMAGE_VERSION}`;

/** Full-bleed: the image covers the whole hero section. */
const HERO_IMAGE_SIZES = "100vw";

type HeroSectionProps = {
  heroImageUrl?: string;
  heroMobileImageUrl?: string;
  heroOverlay?: SiteImageOverlayValue | null;
  heroZoom?: number;
  videoStart?: number;
  videoEnd?: number | null;
  heroFocusDesktop?: SiteImageFocus;
  heroFocusMobile?: SiteImageFocus;
};

export function HeroSection({
  heroImageUrl,
  heroMobileImageUrl,
  heroOverlay,
  heroZoom,
  videoStart,
  videoEnd,
  heroFocusDesktop,
  heroFocusMobile
}: HeroSectionProps) {
  const t = useTranslations();
  const { locale } = useLocale();
  const captionDir = locale === "he" ? "rtl" : "ltr";
  const imageSrc = heroImageUrl === undefined ? HERO_BURGER_IMAGE : heroImageUrl.trim();
  const mobileImageSrc = heroMobileImageUrl?.trim() || imageSrc;
  const isVideo = isVideoMediaUrl(imageSrc);
  const video = resolveHeroVideo(imageSrc, videoStart);
  const useOptimizedImage = mobileImageSrc === imageSrc && canOptimizeSiteImage(imageSrc);
  const mediaStyle = menuImageMediaStyle({
    zoom: heroZoom,
    focusDesktop: heroFocusDesktop,
    focusMobile: heroFocusMobile
  });
  const mobileVideoSrc =
    heroMobileImageUrl && isVideoMediaUrl(heroMobileImageUrl.trim())
      ? heroMobileImageUrl.trim()
      : (video.mobileSrc ?? MOBILE_HERO);
  const showMobileHeroVideo = Boolean(imageSrc);

  return (
    <section id="hero" className="hero hero--cinematic hero--premier hero--solid" aria-label={t.hero.captionTitle}>
      {isVideo && video.poster ? <link rel="preload" as="image" href={video.poster} fetchPriority="high" /> : null}
      <div className={`hero-burger${showMobileHeroVideo || isVideo ? " hero-burger--video" : ""}`}>
        {!imageSrc ? null : isVideo ? (
          <AutoplayVideo
            src={video.src}
            mobileSrc={mobileVideoSrc}
            poster={video.poster}
            videoStart={videoStart}
            videoEnd={videoEnd}
            className="hero-burger-image site-media-focus"
            style={mediaStyle}
            preload="metadata"
          />
        ) : (
          <>
            <div className="hero-media-desktop">
              {useOptimizedImage ? (
                <Image
                  src={imageSrc}
                  alt={DECORATIVE_IMAGE_ALT}
                  width={2048}
                  height={1366}
                  sizes={HERO_IMAGE_SIZES}
                  preload
                  fetchPriority="high"
                  draggable={false}
                  className="hero-burger-image site-media-focus"
                  style={mediaStyle}
                />
              ) : (
                <ResponsiveSiteImage
                  desktopSrc={imageSrc}
                  alt={DECORATIVE_IMAGE_ALT}
                  width={2048}
                  height={1366}
                  loading="eager"
                  fetchPriority="high"
                  className="hero-burger-image site-media-focus"
                  style={mediaStyle}
                />
              )}
            </div>
            <div className="hero-media-mobile-video">
              <AutoplayVideo
                src={MOBILE_HERO}
                poster={video.poster}
                videoStart={videoStart}
                videoEnd={videoEnd}
                className="hero-burger-image site-media-focus"
                style={mediaStyle}
                preload="metadata"
              />
            </div>
          </>
        )}
        {imageSrc ? <SiteImageOverlay overlay={heroOverlay} /> : null}
      </div>

      <div className="hero-caption">
        <div className="hero-caption-inner" dir={captionDir}>
          <h1 className={`hero-caption-title ${heroFont.variable}`} dir="ltr">
            {t.hero.captionTitle}
          </h1>
          <h2 className="hero-location-heading">{t.hero.srTitle}</h2>
        </div>
      </div>
    </section>
  );
}
