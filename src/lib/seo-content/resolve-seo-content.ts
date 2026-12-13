import type { Locale } from "@/i18n/config";
import { getDefaultSeoPageFields } from "@/data/seo-content-defaults";
import { isLegacyBeecommOrderUrl, resolveOrderUrl, rewriteLegacyBeecommUrlsInText } from "@/lib/orders";
import { splitParagraphs } from "@/lib/seo-content/paragraphs";
import { normalizeLocationHoursCopy } from "@/lib/business-hours-copy";
import type {
  ResolvedCategorySeoContent,
  ResolvedSeoPageContent,
  ResolvedSeoStoryBlock,
  SeoCtaBlock,
  SeoFaqBlock,
  SeoFaqItem,
  SeoPageFieldsInput,
  SeoPageId,
  SeoStoryBlock
} from "@/types/seo-content";

const EMPTY_FAQ: Required<SeoFaqBlock> & { items: SeoFaqItem[] } = {
  kicker: "",
  title: "",
  lead: "",
  items: []
};

function pickText(stored?: string | null, fallback?: string): string {
  const value = stored?.trim();
  if (value) return value;
  return fallback?.trim() ?? "";
}

function pickFaqBlock(
  stored: SeoFaqBlock | undefined,
  fallback: SeoFaqBlock | undefined
): Required<SeoFaqBlock> & { items: SeoFaqItem[] } {
  const defaultItems = fallback?.items ?? [];
  const storedItems = stored?.items?.filter(
    (item) => item.question.trim() || item.answer.trim()
  );

  return {
    kicker: pickText(stored?.kicker, fallback?.kicker),
    title: pickText(stored?.title, fallback?.title),
    lead: pickText(stored?.lead, fallback?.lead),
    items: storedItems && storedItems.length > 0 ? storedItems : defaultItems
  };
}

/** CTA is optional: only explicit CMS text is used — never invent from defaults. */
function pickCta(stored: SeoCtaBlock | undefined): SeoCtaBlock {
  const buttonHref = stored?.buttonHref?.trim() || undefined;
  return {
    title: stored?.title?.trim() || undefined,
    body: stored?.body ? rewriteLegacyBeecommUrlsInText(stored.body.trim()) : undefined,
    buttonLabel: stored?.buttonLabel?.trim() || undefined,
    buttonHref: buttonHref
      ? isLegacyBeecommOrderUrl(buttonHref)
        ? resolveOrderUrl(buttonHref)
        : buttonHref
      : undefined
  };
}

function pickStoryBlock(
  stored: SeoStoryBlock | undefined,
  fallback: SeoStoryBlock | undefined
): ResolvedSeoStoryBlock {
  return {
    title: pickText(stored?.title, fallback?.title),
    introductionParagraphs: splitParagraphs(pickText(stored?.introduction, fallback?.introduction)),
    bottomParagraphs: splitParagraphs(pickText(stored?.bottomContent, fallback?.bottomContent))
  };
}

function pickCategoryIntros(
  stored: Record<string, string> | undefined,
  fallback: Record<string, string> | undefined
): Record<string, string> {
  const merged: Record<string, string> = { ...(fallback ?? {}) };
  if (!stored) return merged;

  for (const [key, value] of Object.entries(stored)) {
    const trimmed = value.trim();
    if (trimmed) {
      merged[key] = trimmed;
    }
  }

  return merged;
}

function resolveCategorySeoFields(
  categoryId: string,
  source: SeoPageFieldsInput,
  categoryIntros: Record<string, string>,
  defaults?: SeoPageFieldsInput
): ResolvedCategorySeoContent {
  const stored = source.categoryPages?.[categoryId];
  const defaultCategory = defaults?.categoryPages?.[categoryId];
  const storedIntro = stored?.introduction;
  const introduction =
    storedIntro !== undefined
      ? storedIntro.trim()
      : pickText(undefined, categoryIntros[categoryId]);
  const bottomContent = pickText(stored?.bottomContent, defaultCategory?.bottomContent);

  const faq = pickFaqBlock(stored?.faq, defaultCategory?.faq ?? EMPTY_FAQ);
  return {
    metaTitle: pickText(stored?.metaTitle, defaultCategory?.metaTitle),
    metaDescription: rewriteLegacyBeecommUrlsInText(
      pickText(stored?.metaDescription, defaultCategory?.metaDescription)
    ),
    introduction: rewriteLegacyBeecommUrlsInText(introduction),
    bottomContent: rewriteLegacyBeecommUrlsInText(bottomContent),
    faq: {
      ...faq,
      lead: rewriteLegacyBeecommUrlsInText(faq.lead),
      items: faq.items.map((item) => ({
        ...item,
        question: rewriteLegacyBeecommUrlsInText(item.question),
        answer: rewriteLegacyBeecommUrlsInText(item.answer)
      }))
    },
    cta: pickCta(stored?.cta)
  };
}

function buildCategoryPagesMap(
  source: SeoPageFieldsInput,
  categoryIntros: Record<string, string>,
  defaults?: SeoPageFieldsInput
): Record<string, ResolvedCategorySeoContent> {
  const ids = new Set([
    ...Object.keys(source.categoryPages ?? {}),
    ...Object.keys(defaults?.categoryPages ?? {}),
    ...Object.keys(categoryIntros)
  ]);

  const result: Record<string, ResolvedCategorySeoContent> = {};
  for (const categoryId of ids) {
    result[categoryId] = resolveCategorySeoFields(categoryId, source, categoryIntros, defaults);
  }
  return result;
}

/** Merge stored CMS fields with built-in defaults. Empty stored values fall back. */
export function resolveSeoPageContent(
  locale: Locale,
  pageId: SeoPageId,
  stored?: SeoPageFieldsInput | null
): ResolvedSeoPageContent {
  const defaults = getDefaultSeoPageFields(locale, pageId);
  const source = stored ?? {};

  const hoursCopy = pageId === "locations" ? normalizeLocationHoursCopy : (text: string) => text;
  const scrub = (text: string) => rewriteLegacyBeecommUrlsInText(hoursCopy(text));
  const introduction = scrub(pickText(source.introduction, defaults.introduction));
  const bottomContent = scrub(pickText(source.bottomContent, defaults.bottomContent));
  const faq = pickFaqBlock(source.faq, defaults.faq);
  const categoryIntros = Object.fromEntries(
    Object.entries(pickCategoryIntros(source.categoryIntros, defaults.categoryIntros)).map(
      ([key, value]) => [key, rewriteLegacyBeecommUrlsInText(value)]
    )
  );

  return {
    metaTitle: pickText(source.metaTitle, defaults.metaTitle),
    metaDescription: scrub(pickText(source.metaDescription, defaults.metaDescription)),
    sectionTitle: pickText(source.sectionTitle, defaults.sectionTitle),
    introduction,
    introductionParagraphs: splitParagraphs(introduction),
    bottomContent,
    bottomParagraphs: splitParagraphs(bottomContent),
    faq: {
      ...faq,
      lead: rewriteLegacyBeecommUrlsInText(faq.lead),
      items: faq.items.map((item) => ({
        ...item,
        question: rewriteLegacyBeecommUrlsInText(item.question),
        answer: scrub(item.answer)
      }))
    },
    cta: pickCta(source.cta),
    smashStory: (() => {
      const block = pickStoryBlock(source.smashStory, defaults.smashStory);
      return {
        ...block,
        introductionParagraphs: block.introductionParagraphs.map(rewriteLegacyBeecommUrlsInText),
        bottomParagraphs: block.bottomParagraphs.map(rewriteLegacyBeecommUrlsInText)
      };
    })(),
    grindingStory: (() => {
      const block = pickStoryBlock(source.grindingStory, defaults.grindingStory);
      return {
        ...block,
        introductionParagraphs: block.introductionParagraphs.map(rewriteLegacyBeecommUrlsInText),
        bottomParagraphs: block.bottomParagraphs.map(rewriteLegacyBeecommUrlsInText)
      };
    })(),
    categoryIntros,
    categoryPages: buildCategoryPagesMap(source, categoryIntros, defaults)
  };
}

export function getResolvedCategorySeo(
  content: ResolvedSeoPageContent,
  categoryId: string
): ResolvedCategorySeoContent {
  return (
    content.categoryPages[categoryId] ?? {
      metaTitle: "",
      metaDescription: "",
      introduction: content.categoryIntros[categoryId]?.trim() ?? "",
      bottomContent: "",
      faq: EMPTY_FAQ,
      cta: {}
    }
  );
}

export function getCategoryIntro(
  content: ResolvedSeoPageContent,
  categoryId: string
): string | undefined {
  const intro = getResolvedCategorySeo(content, categoryId).introduction.trim();
  return intro || undefined;
}

export function getMenuSeoIntroParagraphs(content: ResolvedSeoPageContent): string[] {
  return content.introductionParagraphs;
}
