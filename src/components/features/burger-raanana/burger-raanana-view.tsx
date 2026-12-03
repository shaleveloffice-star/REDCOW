import { UtensilsCrossed } from "lucide-react";

import { TrackedAnchor, TrackedLink } from "@/components/analytics/tracked-click";
import { HomeMenuShowcaseSection } from "@/components/features/home/home-menu-showcase-section";
import { MenuBreadcrumbs } from "@/components/features/menu/menu-breadcrumbs";
import { SiteImageOverlay } from "@/components/shared/site-image-overlay";
import { ResponsiveSiteImage } from "@/components/shared/responsive-site-image";
import { SeoFaqSection, type SeoFaqContent } from "@/components/shared/seo-faq-section";
import {
  IconArrowUpRight,
  IconClock,
  IconMap,
  IconMapPin,
  IconPhone
} from "@/components/shared/site-icons";
import { branchAddress, branchMapsUrl, usesDefaultBranchHours } from "@/data/business";
import { BURGER_RAANANA_HERO_IMAGE } from "@/data/site-images.registry";
import type { Locale } from "@/i18n/config";
import { getDirection } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { pickSiteImageMediaStyle } from "@/lib/site-image-media-style";
import { pickSiteImageOverlay } from "@/lib/site-image-overlay";
import { resolveSiteImagePair } from "@/lib/site-image-url";
import type { Branch, MenuItem } from "@/types/content";
import type { SiteImagesMap } from "@/types/site-images";

import type { BurgerRaananaCopy } from "./burger-raanana-copy";
import styles from "./burger-raanana.module.css";

const HERO_IMAGE_ID = "burger-raanana-hero";

type DeliveryZone = { name: string; areasNote?: string };

type BurgerRaananaViewProps = {
  locale: Locale;
  messages: Messages;
  copy: BurgerRaananaCopy;
  siteImages?: SiteImagesMap;
  faq: SeoFaqContent;
  branch?: Branch;
  orderUrl: string;
  phone: string;
  menuItems: MenuItem[];
  deliveryZones: ReadonlyArray<DeliveryZone>;
  deliveryZonesNote: string;
};

export function BurgerRaananaView({
  locale,
  messages: t,
  copy,
  siteImages,
  faq,
  branch,
  orderUrl,
  phone,
  menuItems,
  deliveryZones,
  deliveryZonesNote
}: BurgerRaananaViewProps) {
  const mapsUrl = branchMapsUrl(branch);
  const address = branchAddress(branch, locale);
  const defaultHours = usesDefaultBranchHours(branch);
  const hero = resolveSiteImagePair(siteImages, HERO_IMAGE_ID, BURGER_RAANANA_HERO_IMAGE);

  return (
    <div className={styles.page} dir={getDirection(locale)}>
      <section className={styles.hero} aria-labelledby="burger-raanana-title">
        {hero.desktop ? (
          <ResponsiveSiteImage
            desktopSrc={hero.desktop}
            mobileSrc={hero.mobile}
            alt={copy.heroImageAlt}
            className={styles.heroImage}
            loading="eager"
            fetchPriority="high"
            style={pickSiteImageMediaStyle(siteImages, HERO_IMAGE_ID)}
          />
        ) : null}
        <SiteImageOverlay overlay={pickSiteImageOverlay(siteImages, HERO_IMAGE_ID)} />
        <div className={styles.heroShade} aria-hidden="true" />

        <div className={styles.shell}>
          <MenuBreadcrumbs
            items={[{ label: t.nav.home, href: "/" }, { label: copy.breadcrumb }]}
          />
          <p className={styles.kicker}>{copy.kicker}</p>
          <h1 id="burger-raanana-title" className={styles.title}>
            {copy.heading}
          </h1>
          <p className={styles.lead}>{copy.lead}</p>

          <div className={styles.actions}>
            <TrackedAnchor
              href={orderUrl}
              className={`${styles.btn} ${styles.btnPrimary}`}
              eventName="order_open"
              source="burger_raanana"
            >
              <span>{copy.orderCta}</span>
              <IconArrowUpRight className={styles.btnIcon} />
            </TrackedAnchor>
            <TrackedLink
              href="/menu"
              className={`${styles.btn} ${styles.btnGhost}`}
              eventName="menu_open"
              source="burger_raanana"
            >
              <span>{copy.menuCta}</span>
            </TrackedLink>
            <TrackedAnchor
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btn} ${styles.btnGhost}`}
              eventName="location_open"
              source="burger_raanana"
              eventParams={{ network: "maps" }}
            >
              <IconMap className={styles.btnIcon} />
              <span>{t.location.navigate}</span>
            </TrackedAnchor>
          </div>

          <ul className={styles.badges}>
            {copy.badges.map((badge) => (
              <li key={badge}>{badge}</li>
            ))}
          </ul>

          <dl className={styles.meta}>
            <div className={styles.metaItem}>
              <dt>{t.location.locationHeading}</dt>
              <dd>{address}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>{t.location.hoursHeading}</dt>
              <dd>
                {defaultHours ? (
                  <>
                    <span>
                      {t.location.days.sunThu} <span dir="ltr">{t.location.hours.sunThu}</span>
                    </span>
                    <br />
                    <span>
                      {t.location.days.sat} <span dir="ltr">{t.location.hours.sat}</span>
                    </span>
                  </>
                ) : (
                  branch?.openingHours
                )}
              </dd>
            </div>
            {phone ? (
              <div className={styles.metaItem}>
                <dt>{copy.phoneTitle}</dt>
                <dd dir="ltr">{phone}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="burger-raanana-info-title">
        <div className={styles.shell}>
          <header className={styles.sectionHead}>
            <p className={styles.sectionKicker}>{copy.infoKicker}</p>
            <h2 id="burger-raanana-info-title" className={styles.sectionTitle}>
              {copy.infoTitle}
            </h2>
          </header>

          <div className={styles.infoGrid}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <IconMapPin className={styles.cardIconSvg} />
              </span>
              <h3 className={styles.cardTitle}>{t.location.locationHeading}</h3>
              <p className={styles.cardText}>{address}</p>
              <p className={styles.cardMuted}>{t.location.parking}</p>
              <TrackedAnchor
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cardLink}
                eventName="location_open"
                source="burger_raanana"
                eventParams={{ network: "maps" }}
              >
                <span>{t.location.navigate}</span>
                <IconArrowUpRight className={styles.cardLinkIcon} />
              </TrackedAnchor>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <IconClock className={styles.cardIconSvg} />
              </span>
              <h3 className={styles.cardTitle}>{t.location.hoursHeading}</h3>
              {defaultHours ? (
                <dl className={styles.hours}>
                  <div>
                    <dt>{t.location.days.sunThu}</dt>
                    <dd>{t.location.hours.sunThu}</dd>
                  </div>
                  {t.location.hours.fri ? (
                    <div>
                      <dt>{t.location.days.fri}</dt>
                      <dd>{t.location.hours.fri}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>{t.location.days.sat}</dt>
                    <dd>{t.location.hours.sat}</dd>
                  </div>
                </dl>
              ) : (
                <p className={styles.cardText}>{branch?.openingHours}</p>
              )}
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <IconPhone className={styles.cardIconSvg} />
              </span>
              <h3 className={styles.cardTitle}>{copy.phoneTitle}</h3>
              {phone ? (
                <p className={`${styles.cardText} ${styles.cardPhone}`} dir="ltr">
                  {phone}
                </p>
              ) : null}
              <p className={styles.cardMuted}>{copy.phoneNote}</p>
              {phone ? (
                <TrackedAnchor
                  href={`tel:${phone}`}
                  className={styles.cardLink}
                  eventName="phone_click"
                  source="burger_raanana"
                >
                  <span>{copy.callCta}</span>
                  <IconArrowUpRight className={styles.cardLinkIcon} />
                </TrackedAnchor>
              ) : null}
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <UtensilsCrossed className={styles.cardIconSvg} strokeWidth={1.8} />
              </span>
              <h3 className={styles.cardTitle}>{copy.serviceTitle}</h3>
              <p className={styles.cardText}>{copy.serviceNote}</p>
              <p className={styles.cardMuted}>{t.location.kosher}</p>
              <TrackedAnchor
                href={orderUrl}
                className={styles.cardLink}
                eventName="order_open"
                source="burger_raanana"
              >
                <span>{copy.serviceLink}</span>
                <IconArrowUpRight className={styles.cardLinkIcon} />
              </TrackedAnchor>
            </article>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="burger-raanana-why-title">
        <div className={styles.shell}>
          <header className={styles.sectionHead}>
            <p className={styles.sectionKicker}>{copy.whyKicker}</p>
            <h2 id="burger-raanana-why-title" className={styles.sectionTitle}>
              {copy.whyTitle}
            </h2>
          </header>
          <ol className={styles.whyList}>
            {copy.why.map((item, index) => (
              <li key={item.title} className={styles.whyItem}>
                <span className={styles.whyNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.whyTitle}>{item.title}</h3>
                <p className={styles.whyText}>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <HomeMenuShowcaseSection items={menuItems} />

      <section className={styles.section} aria-labelledby="burger-raanana-zones-title">
        <div className={styles.shell}>
          <header className={styles.sectionHead}>
            <h2 id="burger-raanana-zones-title" className={styles.sectionTitle}>
              {t.locations.deliveryZonesTitle}
            </h2>
            <p className={styles.sectionLead}>{deliveryZonesNote}</p>
          </header>
          <ul className={styles.zones}>
            {deliveryZones.map((zone) => (
              <li key={`${zone.name}-${zone.areasNote ?? ""}`} className={styles.zone}>
                <span>{zone.name}</span>
                {zone.areasNote ? <small>{zone.areasNote}</small> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SeoFaqSection faq={faq} titleId="burger-raanana-faq-title" />

      <section className={styles.ctaSection} aria-labelledby="burger-raanana-cta-title">
        <div className={styles.shell}>
          <div className={styles.cta}>
            <p className={styles.ctaMark} aria-hidden="true">
              SO WHAT?
            </p>
            <h2 id="burger-raanana-cta-title" className={styles.ctaTitle}>
              {copy.ctaTitle}
            </h2>
            <p className={styles.ctaText}>{copy.ctaText}</p>
            <div className={styles.actions}>
              <TrackedAnchor
                href={orderUrl}
                className={`${styles.btn} ${styles.btnDark}`}
                eventName="order_open"
                source="burger_raanana"
              >
                <span>{copy.orderCta}</span>
                <IconArrowUpRight className={styles.btnIcon} />
              </TrackedAnchor>
              <TrackedAnchor
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.btn} ${styles.btnDarkGhost}`}
                eventName="location_open"
                source="burger_raanana"
                eventParams={{ network: "maps" }}
              >
                <IconMap className={styles.btnIcon} />
                <span>{t.location.navigate}</span>
              </TrackedAnchor>
              {phone ? (
                <TrackedAnchor
                  href={`tel:${phone}`}
                  className={`${styles.btn} ${styles.btnDarkGhost}`}
                  eventName="phone_click"
                  source="burger_raanana"
                >
                  <IconPhone className={styles.btnIcon} />
                  <span>{copy.callCta}</span>
                </TrackedAnchor>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
