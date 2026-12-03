import type { Locale } from "@/i18n/config";
import type { SeoFaqContent } from "@/lib/seo/faq-utils";

type FaqContext = { address: string; hours: string; phone: string; zonesNote: string };

export type BurgerRaananaCopy = {
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  kicker: string;
  heading: string;
  lead: string;
  orderCta: string;
  menuCta: string;
  callCta: string;
  heroImageAlt: string;
  badges: string[];
  infoKicker: string;
  infoTitle: string;
  phoneTitle: string;
  phoneNote: string;
  serviceTitle: string;
  serviceNote: string;
  serviceLink: string;
  whyKicker: string;
  whyTitle: string;
  why: { title: string; text: string }[];
  ctaTitle: string;
  ctaText: string;
  faq: (context: FaqContext) => SeoFaqContent;
};

export const BURGER_RAANANA_COPY: Record<Locale, BurgerRaananaCopy> = {
  he: {
    metaTitle: "המבורגר רעננה - שעות, כתובת והזמנה | SO WHAT",
    metaDescription:
      "המבורגר רעננה ב־SO WHAT: רחוב אחוזה 96, שעות פעילות, תפריט כשר והזמנה לאיסוף עצמי או משלוח. בשר טרי שנטחן במקום, על הפלנצ׳ה.",
    breadcrumb: "המבורגר רעננה",
    kicker: "SO WHAT · אחוזה 96, רעננה",
    heading: "המבורגר רעננה",
    lead: "בשר שנטחן במקום, פלנצ׳ה חמה, וכל מנה שעולה רק אחרי ההזמנה. המבורגר כשר בלב רעננה, בלי קיצורי דרך.",
    orderCta: "להזמנה",
    menuCta: "לתפריט",
    callCta: "התקשרו",
    heroImageAlt: "קציצת המבורגר על הפלנצ׳ה עם אדים",
    badges: ["כשר בהשגחת רבנות", "בשר טרי שנטחן במקום", "איסוף עצמי ומשלוחים"],
    infoKicker: "הפרטים",
    infoTitle: "מה צריך לדעת לפני שמגיעים",
    phoneTitle: "טלפון",
    phoneNote: "שאלות על ההזמנה? התקשרו אלינו.",
    serviceTitle: "איך מזמינים",
    serviceNote: "ישיבה במקום, איסוף עצמי או משלוח לפי אזורי החלוקה.",
    serviceLink: "להזמנה עכשיו",
    whyKicker: "למה SO WHAT",
    whyTitle: "המבורגר שמתחיל בבשר",
    why: [
      { title: "בשר שנטחן במקום", text: "הבשר נטחן אצלנו מדי יום, כך שכל המבורגר מתחיל טרי." },
      { title: "על הפלנצ׳ה, אחרי ההזמנה", text: "כל מנה עולה לפלנצ׳ה רק אחרי שהזמנתם, כדי שתקבלו אותה חמה." },
      { title: "כשר בהשגחת רבנות", text: "מסעדה כשרה בהשגחת הרבנות. התפריט כולו כשר." }
    ],
    ctaTitle: "מוכנים לביס?",
    ctaText: "הזמינו עכשיו, או בואו אלינו לאחוזה 96 ברעננה.",
    faq: ({ address, hours, phone, zonesNote }) => ({
      kicker: "FAQ",
      title: "שאלות נפוצות על המבורגר רעננה",
      lead: "כתובת, שעות, כשרות והזמנה - בקצרה.",
      items: [
        {
          question: "איפה נמצאת SO WHAT?",
          answer: `SO WHAT נמצאת ב${address}. אפשר לנווט אלינו ישירות מהכפתור בעמוד.`
        },
        {
          question: "מה שעות הפעילות?",
          answer: `${hours}. מומלץ לבדוק לפני ההגעה, במיוחד בחגים ומועדים.`
        },
        {
          question: "האם ההמבורגר ב־SO WHAT כשר?",
          answer: "כן. SO WHAT היא מסעדה כשרה הפועלת בהשגחת רבנות, והתפריט כשר."
        },
        {
          question: "אפשר להזמין משלוח או איסוף עצמי?",
          answer: `כן. אפשר להזמין לאיסוף עצמי או למשלוח דרך כפתור ההזמנה באתר. ${zonesNote}${phone ? ` לשאלות אפשר להתקשר ל־${phone}.` : ""}`
        }
      ]
    })
  },
  en: {
    metaTitle: "Burger in Raanana - Hours, Address & Ordering | SO WHAT",
    metaDescription:
      "SO WHAT burgers in Raanana: 96 Ahuza St., opening hours, a kosher menu and ordering for pickup or delivery. Fresh beef ground on site, cooked on the plancha.",
    breadcrumb: "Burger Raanana",
    kicker: "SO WHAT · 96 Ahuza St., Raanana",
    heading: "Burger Raanana",
    lead: "Beef ground on site, a hot plancha, and every order cooked only after you place it. A kosher burger in the heart of Raanana, no shortcuts.",
    orderCta: "Order now",
    menuCta: "See the menu",
    callCta: "Call us",
    heroImageAlt: "A burger patty steaming on the plancha",
    badges: ["Kosher under rabbinate supervision", "Fresh beef ground on site", "Pickup & delivery"],
    infoKicker: "The details",
    infoTitle: "What to know before you come",
    phoneTitle: "Phone",
    phoneNote: "Questions about your order? Give us a call.",
    serviceTitle: "How to order",
    serviceNote: "Dine in, pickup or delivery within our delivery areas.",
    serviceLink: "Order now",
    whyKicker: "Why SO WHAT",
    whyTitle: "A burger that starts with the beef",
    why: [
      { title: "Beef ground on site", text: "We grind the beef here every day, so every burger starts fresh." },
      { title: "On the plancha, after you order", text: "Every dish hits the plancha only after you order, so it reaches you hot." },
      { title: "Kosher under rabbinate supervision", text: "A kosher restaurant under rabbinate supervision. The whole menu is kosher." }
    ],
    ctaTitle: "Ready for a bite?",
    ctaText: "Order now, or drop by at 96 Ahuza St., Raanana.",
    faq: ({ address, hours, phone, zonesNote }) => ({
      kicker: "FAQ",
      title: "Burger Raanana - frequently asked questions",
      lead: "Address, hours, kosher status and ordering - in short.",
      items: [
        {
          question: "Where is SO WHAT?",
          answer: `SO WHAT is at ${address}. Use the navigate button on this page to get directions.`
        },
        {
          question: "What are the opening hours?",
          answer: `${hours}. We recommend checking before you come, especially around holidays.`
        },
        {
          question: "Is the burger at SO WHAT kosher?",
          answer: "Yes. SO WHAT is a kosher restaurant under rabbinate supervision, and the menu is kosher."
        },
        {
          question: "Can I order delivery or pickup?",
          answer: `Yes. You can order for pickup or delivery through the order button on the site. ${zonesNote}${phone ? ` For questions, call ${phone}.` : ""}`
        }
      ]
    })
  },
  fr: {
    metaTitle: "Burger à Raanana - Horaires, adresse et commande | SO WHAT",
    metaDescription:
      "Les burgers SO WHAT à Raanana : 96 rue Ahuza, horaires, menu casher et commande à emporter ou en livraison. Bœuf frais haché sur place, cuit sur la plancha.",
    breadcrumb: "Burger Raanana",
    kicker: "SO WHAT · 96 rue Ahuza, Raanana",
    heading: "Burger Raanana",
    lead: "Bœuf haché sur place, plancha brûlante, et chaque plat cuit uniquement après votre commande. Un burger casher au cœur de Raanana, sans raccourci.",
    orderCta: "Commander",
    menuCta: "Voir le menu",
    callCta: "Appeler",
    heroImageAlt: "Un steak haché fumant sur la plancha",
    badges: ["Casher sous supervision rabbinique", "Bœuf frais haché sur place", "À emporter et livraison"],
    infoKicker: "Les détails",
    infoTitle: "Ce qu'il faut savoir avant de venir",
    phoneTitle: "Téléphone",
    phoneNote: "Une question sur votre commande ? Appelez-nous.",
    serviceTitle: "Comment commander",
    serviceNote: "Sur place, à emporter ou en livraison selon nos zones.",
    serviceLink: "Commander maintenant",
    whyKicker: "Pourquoi SO WHAT",
    whyTitle: "Un burger qui commence par la viande",
    why: [
      { title: "Bœuf haché sur place", text: "Nous hachons le bœuf ici chaque jour : chaque burger commence frais." },
      { title: "Sur la plancha, après commande", text: "Chaque plat passe sur la plancha seulement après votre commande, pour arriver chaud." },
      { title: "Casher sous supervision rabbinique", text: "Un restaurant casher sous supervision rabbinique. Tout le menu est casher." }
    ],
    ctaTitle: "Prêt pour une bouchée ?",
    ctaText: "Commandez maintenant, ou passez nous voir au 96 rue Ahuza, Raanana.",
    faq: ({ address, hours, phone, zonesNote }) => ({
      kicker: "FAQ",
      title: "Burger Raanana - questions fréquentes",
      lead: "Adresse, horaires, statut casher et commande, en bref.",
      items: [
        {
          question: "Où se trouve SO WHAT ?",
          answer: `SO WHAT se trouve au ${address}. Utilisez le bouton d'itinéraire de cette page.`
        },
        {
          question: "Quels sont les horaires ?",
          answer: `${hours}. Nous conseillons de vérifier avant de venir, surtout pendant les fêtes.`
        },
        {
          question: "Le burger de SO WHAT est-il casher ?",
          answer: "Oui. SO WHAT est un restaurant casher sous supervision rabbinique, et le menu est casher."
        },
        {
          question: "Peut-on commander à emporter ou en livraison ?",
          answer: `Oui. Vous pouvez commander à emporter ou en livraison via le bouton de commande du site. ${zonesNote}${phone ? ` Pour toute question, appelez le ${phone}.` : ""}`
        }
      ]
    })
  }
};
