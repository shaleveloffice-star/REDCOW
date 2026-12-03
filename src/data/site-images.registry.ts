import type { SiteImageCatalogItem, SiteImageGroup } from "@/types/site-images";

import { SITE_LOGO_SRC } from "@/data/brand-assets";

export { SITE_LOGO_SRC };

export const HERO_DEFAULT_IMAGE_URL = "/images/hero/nb-burger-hero.jpg";
export const HERO_DEFAULT_VIDEO_URL = "/videos/hero-nb-experience.mp4";
export const HERO_DEFAULT_POSTER_URL = HERO_DEFAULT_IMAGE_URL;

export const PLANCHA_HERO_IMAGE = "/images/plancha/plancha-hero.jpg";
export const PLANCHA_MEAT_IMAGE = "/images/plancha/plancha-meat.png";
export const PLANCHA_SEAR_IMAGE = "/images/plancha/plancha-sear.png";
export const PLANCHA_BITE_IMAGE = "/images/plancha/plancha-bite.png";
export const PLANCHA_BURGERS_IMAGE = "/images/plancha/plancha-burgers.jpg";

export const KITCHEN_BURGER_IMAGE =
  "https://media.base44.com/images/public/6a10bf460e2c0b52f6df3949/250dd08d5_generated_50e0af93.png";
export const KITCHEN_SIDES_IMAGE =
  "https://media.base44.com/images/public/6a10bf460e2c0b52f6df3949/0839e085a_generated_166b5f83.png";
export const KITCHEN_SAUCES_IMAGE =
  "https://media.base44.com/images/public/6a10bf460e2c0b52f6df3949/81424122c_generated_cf166321.png";
export const KITCHEN_GRILL_IMAGE = "/images/kitchen/kitchen-footer.jpg";

export const ATMOSPHERE_WIDE_IMAGE = "/images/atmosphere/atmosphere-bun-top.png";
export const ATMOSPHERE_PEOPLE_IMAGE =
  "https://media.base44.com/images/public/6a10bf460e2c0b52f6df3949/c51161c5a_generated_374fe50f.png";
export const ATMOSPHERE_SIGN_IMAGE =
  "https://media.base44.com/images/public/6a10bf460e2c0b52f6df3949/d1c62ae3c_generated_d1880d3a.png";
export const ATMOSPHERE_FOOD_IMAGE = "/videos/atmosphere-drone.mp4";
export const ATMOSPHERE_BURGER_STACK_IMAGE =
  "/images/atmosphere/atmosphere-burger-stack.png";
export const ATMOSPHERE_BOTTOM_IMAGE = ATMOSPHERE_WIDE_IMAGE;

export const HOME_HERO_IMAGE = "/images/hero/nb-burger-hero.webp";
export const HOME_GRINDING_VIDEO = "/videos/home-grinding-20261118.mp4";
export const HOME_ATMOSPHERE_SLIDE_1 = "/images/atmosphere/atmosphere-slide-1.webp";
export const HOME_ATMOSPHERE_SLIDE_2 = "/images/atmosphere/atmosphere-slide-2.webp";
export const HOME_ATMOSPHERE_SLIDE_3 = "/images/atmosphere/atmosphere-slide-3.webp";
export const HOME_ATMOSPHERE_THIRD_1 = "/images/atmosphere/atmosphere-third-1.png";
export const HOME_ATMOSPHERE_THIRD_2 = "/images/atmosphere/atmosphere-third-2.png";
export const HOME_ATMOSPHERE_THIRD_3 = "/images/atmosphere/atmosphere-third-3.png";

export const BURGER_ASSEMBLY_IMAGES = {
  bunTop: "/burger/bun-top.png",
  sauce: "/burger/sauce.png",
  lettuce: "/burger/lettuce.png",
  tomato: "/burger/tomato.png",
  patty: "/burger/patty.png",
  bunBottom: "/burger/bun-bottom.png"
} as const;

export const LOCATION_EXTERIOR_IMAGE = "/images/location/exterior.jpg";
export const BURGER_RAANANA_HERO_IMAGE = "/images/hero/nb-burger-hero.jpg";
export const HOME_STORY_IMAGE = "/images/home/story-section-burger.webp";
export const HOME_SMASH_IMAGE = PLANCHA_SEAR_IMAGE;

export const ABOUT_PAGE_IMAGES = {
  hero: "/images/hero/burger-hero.png",
  classic: "/images/menu/nb-menu-burger.png",
  fries: "/images/menu/nb-menu-burger.png",
  experience: "/images/hero/nb-burger-hero.jpg",
  smoked: "/images/menu/nb-menu-burger.png"
} as const;

function item(
  id: string,
  label: string,
  location: string,
  imageUrl: string
): SiteImageCatalogItem {
  return {
    id,
    label,
    location,
    imageUrl,
    source: "static",
    defaultImageUrl: imageUrl
  };
}

export const STATIC_SITE_IMAGE_GROUPS: SiteImageGroup[] = [
  { title: "שיתוף קישורים", items: [item("site-share", "תמונת שיתוף", "תצוגת קישור", HOME_HERO_IMAGE)] },
  {
    title: "מיתוג",
    items: [item("brand-logo", "לוגו SO WHAT", "כותרת האתר / לוגו", SITE_LOGO_SRC)]
  },
  {
    title: "דף הבית - גיבור",
    items: [
      item("hero-burger", "תמונת הגיבור", "סקשן הגיבור (ראש הדף)", HOME_HERO_IMAGE)
    ]
  },
  {
    title: "דף הבית - על הפלנצ׳ה",
    items: [
      item("plancha-hero", "תמונת גיבור - הפלנצ׳ה", "סקשן על הפלנצ׳ה (רקע עליון)", PLANCHA_HERO_IMAGE),
      item("plancha-meat", "הבשר", "כרטיס: הבשר", PLANCHA_MEAT_IMAGE),
      item("plancha-sear", "הצריבה", "כרטיס: הצריבה", PLANCHA_SEAR_IMAGE),
      item("plancha-bite", "הביס", "כרטיס: הביס", PLANCHA_BITE_IMAGE),
      item("plancha-burgers", "מבחר המבורגרים", "תמונת סיום הסקשן", PLANCHA_BURGERS_IMAGE)
    ]
  },
  {
    title: "דף הבית - מה יוצא מהמטבח",
    items: [
      item("kitchen-burger", "המבורגרים", "כרטיס: המבורגרים", KITCHEN_BURGER_IMAGE),
      item("kitchen-sides", "תוספות", "כרטיס: תוספות", KITCHEN_SIDES_IMAGE),
      item("kitchen-sauces", "רוטבים", "כרטיס: רוטבים", KITCHEN_SAUCES_IMAGE),
      item("kitchen-grill", "פלנצ׳ה בוערת", "תמונת סיום הסקשן", KITCHEN_GRILL_IMAGE)
    ]
  },
  {
    title: "דף הבית - האווירה",
    items: [
      item("atmosphere-wide", "לחמנייה עליונה", "גלריית האווירה", ATMOSPHERE_WIDE_IMAGE),
      item("atmosphere-people", "אנשים נהנים", "גלריית האווירה", ATMOSPHERE_PEOPLE_IMAGE),
      item("atmosphere-sign", "שלט SO WHAT", "גלריית האווירה", ATMOSPHERE_SIGN_IMAGE),
      item("atmosphere-food", "צילום מהרחפן", "גלריית האווירה", ATMOSPHERE_FOOD_IMAGE),
      item(
        "atmosphere-burger-stack",
        "מבורגר מפורק",
        "גלריית האווירה (סקשן עליון)",
        ATMOSPHERE_BURGER_STACK_IMAGE
      ),
      item("atmosphere-bottom", "לחמנייה תחתונה", "גלריית האווירה", ATMOSPHERE_BOTTOM_IMAGE),
      item("atmosphere-slide-1", "אווירה - תמונה 1", "סקשן האווירה (דף הבית)", HOME_ATMOSPHERE_SLIDE_1),
      item("atmosphere-slide-2", "אווירה - תמונה 2", "סקשן האווירה (דף הבית)", HOME_ATMOSPHERE_SLIDE_2),
      item("atmosphere-third-1", "אווירה - תמונה 3", "סקשן האווירה (דף הבית)", HOME_ATMOSPHERE_THIRD_1),
      item("atmosphere-slide-3", "אווירה - תמונה 4", "סקשן האווירה (דף הבית)", HOME_ATMOSPHERE_SLIDE_3),
      item("atmosphere-third-2", "אווירה - תמונה 5", "סקשן האווירה (דף הבית)", HOME_ATMOSPHERE_THIRD_2),
      item("atmosphere-third-3", "אווירה - תמונה 6", "סקשן האווירה (דף הבית)", HOME_ATMOSPHERE_THIRD_3)
    ]
  },
  {
    title: "דף הבית - לא עוד המבורגר",
    items: [
      item(
        "home-story",
        "תמונת הסקשן",
        "סקשן לא עוד המבורגר (דף הבית)",
        HOME_STORY_IMAGE
      )
    ]
  },
  {
    title: "דף הבית - טחינה במקום",
    items: [item("home-grinding", "מדיה של הסקשן", "סקשן טחינה במקום", HOME_GRINDING_VIDEO)]
  },
  {
    title: "דף הבית - סמאש",
    items: [item("home-smash", "תמונת הסקשן", "סקשן סמאש (דף הבית)", HOME_SMASH_IMAGE)]
  },
  {
    title: "דף הבית - מיקום ושעות",
    items: [
      item("location-exterior", "חזית המסעדה", "סקשן מיקום ושעות", LOCATION_EXTERIOR_IMAGE)
    ]
  },
  {
    title: "המבורגר רעננה - גיבור",
    items: [item("burger-raanana-hero", "תמונת הרקע", "עמוד המבורגר רעננה (רקע עליון)", BURGER_RAANANA_HERO_IMAGE)]
  },
  {
    title: "דף אודות",
    items: [
      item("about-hero", "גיבור", "דף אודות", ABOUT_PAGE_IMAGES.hero),
      item("about-classic", "מנה קלאסית", "דף אודות", ABOUT_PAGE_IMAGES.classic),
      item("about-fries", "צ׳יפס", "דף אודות", ABOUT_PAGE_IMAGES.fries),
      item("about-experience", "חוויה", "דף אודות", ABOUT_PAGE_IMAGES.experience),
      item("about-smoked", "המבורגר מעושן", "דף אודות", ABOUT_PAGE_IMAGES.smoked)
    ]
  }
];

/** Burger Raanana landing page only — used in /admin/pages/burger-raanana image editor. */
export const BURGER_RAANANA_IMAGE_GROUPS: SiteImageGroup[] = [
  {
    title: "המבורגר רעננה - גיבור",
    items: [item("burger-raanana-hero", "תמונת הרקע", "רקע העמוד הראשי", BURGER_RAANANA_HERO_IMAGE)]
  }
];

/** Homepage sections only — used in /admin/pages/home image editor. */
export const HOME_PAGE_SITE_IMAGE_GROUPS: SiteImageGroup[] = [
  {
    title: "גיבור (Hero)",
    items: [item("hero-burger", "תמונת הגיבור", "סקשן הגיבור", HOME_HERO_IMAGE)]
  },
  {
    title: "סיפור המותג",
    items: [
      item("home-story", "תמונת הסקשן", "סקשן סיפור המותג", HOME_STORY_IMAGE)
    ]
  },
  {
    title: "האווירה",
    items: [
      item("atmosphere-slide-1", "תמונה 1", "סקשן האווירה", HOME_ATMOSPHERE_SLIDE_1),
      item("atmosphere-slide-2", "תמונה 2", "סקשן האווירה", HOME_ATMOSPHERE_SLIDE_2),
      item("atmosphere-third-1", "תמונה 3", "סקשן האווירה", HOME_ATMOSPHERE_THIRD_1),
      item("atmosphere-slide-3", "תמונה 4", "סקשן האווירה", HOME_ATMOSPHERE_SLIDE_3),
      item("atmosphere-third-2", "תמונה 5", "סקשן האווירה", HOME_ATMOSPHERE_THIRD_2),
      item("atmosphere-third-3", "תמונה 6", "סקשן האווירה", HOME_ATMOSPHERE_THIRD_3)
    ]
  },
  {
    title: "טחינה במקום",
    items: [item("home-grinding", "מדיה של הסקשן", "סקשן טחינה במקום", HOME_GRINDING_VIDEO)]
  },
  {
    title: "סמאש",
    items: [item("home-smash", "תמונת הסקשן", "סקשן סמאש", HOME_SMASH_IMAGE)]
  },
  {
    title: "מיקום ושעות",
    items: [
      item("location-exterior", "חזית המסעדה", "סקשן מיקום", LOCATION_EXTERIOR_IMAGE)
    ]
  }
];
