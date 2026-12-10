import Link from "next/link";
import type { ReactNode } from "react";

import { resolveOrderUrl } from "@/lib/orders";
import { isSafePublicHref } from "@/lib/security/safe-url";

/** Matches images first (`![alt](url)`), then links (`[label](url)`). */
const INLINE_MARKDOWN_TOKEN = /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)/g;

function SafeInlineLink({ href, children }: { href: string; children: ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className="seo-inline-link">
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className="seo-inline-link" target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function SafeInlineImage({ src, alt }: { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- CMS/admin paths; keep flexible for local + remote media
    <img className="seo-inline-image" src={src} alt={alt || ""} loading="lazy" decoding="async" />
  );
}

/** Renders plain text with optional markdown links/images: [label](/path), ![alt](/image.jpg). */
export function renderInlineMarkdown(text: string): ReactNode {
  const source = text ?? "";
  if (!source) return null;
  if (!source.includes("[")) return source;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const pattern = new RegExp(INLINE_MARKDOWN_TOKEN.source, "g");

  while ((match = pattern.exec(source)) !== null) {
    const [full, imageAlt, imageHref, linkLabel, linkHref] = match;
    if (match.index > lastIndex) {
      nodes.push(source.slice(lastIndex, match.index));
    }

    if (typeof imageHref === "string") {
      const href = imageHref.trim();
      if (href && isSafePublicHref(href)) {
        nodes.push(
          <SafeInlineImage key={`${match.index}-img-${href}`} src={href} alt={(imageAlt ?? "").trim()} />
        );
      } else {
        nodes.push(full);
      }
    } else {
      const rawHref = (linkHref ?? "").trim();
      const href = /^https:\/\/orders\.beecommcloud\.com(?:[\/#?]|$)/i.test(rawHref)
        ? resolveOrderUrl(rawHref)
        : rawHref;
      if (linkLabel && href && isSafePublicHref(href)) {
        nodes.push(
          <SafeInlineLink key={`${match.index}-${href}`} href={href}>
            {linkLabel}
          </SafeInlineLink>
        );
      } else {
        nodes.push(full);
      }
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex));
  }

  return nodes.length === 1 ? nodes[0] : nodes;
}
