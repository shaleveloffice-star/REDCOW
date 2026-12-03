import { analyticsAllowed } from "@/lib/analytics-consent";
import { sendSiteMetric, type SiteMetric } from "@/lib/site-statistics";
import { analyticsPageLocation } from "@/lib/analytics-url";
export const GA_MEASUREMENT_ID = "G-2TM782BRGC";

export type AnalyticsSource =
  | "desktop_navbar"
  | "mobile_navbar"
  | "mobile_sticky_cta"
  | "mobile_nav_overlay"
  | "menu"
  | "menu_item"
  | "home"
  | "home_location"
  | "locations"
  | "burger_raanana"
  | "home_menu_showcase"
  | "home_social"
  | "footer";

export type TrackEventParams = {
  source: AnalyticsSource;
  page?: string;
  /** @deprecated Prefer `source`. Mirrored for GA4 report compatibility. */
  location?: string;
  [key: string]: unknown;
};

type GtagFunction = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFunction;
  }
}

const isGaDebugEnabled = process.env.NEXT_PUBLIC_GA_DEBUG === "true";

/**
 * Official gtag.js stub: queue commands onto dataLayer via the `arguments` object.
 * gtag.js (loaded separately) consumes this queue. Automatic hits do not need this;
 * custom events do.
 */
function ensureGtag(): GtagFunction {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    return window.gtag;
  }

  const gtag: GtagFunction = function gtag() {
    window.dataLayer!.push(arguments);
  };
  window.gtag = gtag;
  return gtag;
}

function debugParams(): { debug_mode?: true } {
  return isGaDebugEnabled ? { debug_mode: true } : {};
}

/** Path only: business-event labels must not contain private query data. */
export function getAnalyticsPage(): string {
  if (typeof window === "undefined" || !analyticsAllowed()) {
    return "";
  }
  return window.location.pathname;
}

export function isAdminAnalyticsPath(path: string): boolean {
  return path === "/unsubscribe" || path === "/admin" || path.startsWith("/admin/");
}

export function trackPageView(url: string): void {
  if (typeof window === "undefined" || !analyticsAllowed()) {
    return;
  }
  if (isAdminAnalyticsPath(url.split("?")[0] ?? url)) {
    return;
  }

  // Bootstrap config uses send_page_view: false. Fire SPA page_view explicitly once
  // per route change — do not call gtag('config') again for the same hit.
  ensureGtag()("event", "page_view", {
    page_path: url.split(/[?#]/)[0],
    page_location: analyticsPageLocation(window.location.href),
    ...debugParams()
  });
}

/**
 * Keep UI placement separate from campaign attribution. `source` is an internal
 * caller argument only, not a GA4 traffic-source parameter.
 */
export function trackEvent(eventName: string, params: TrackEventParams): void {
  if (typeof window === "undefined" || !analyticsAllowed()) {
    return;
  }

  const page = params.page ?? getAnalyticsPage();
  if (isAdminAnalyticsPath(page.split("?")[0] ?? page)) {
    return;
  }

  const { source, page: _page, location: _location, ...rest } = params;

  const metrics: Partial<Record<string, SiteMetric>> = {
    order_open: "orders", phone_click: "phones", location_open: "directions"
  };
  const metric = metrics[eventName];
  if (metric) sendSiteMetric(page.split(/[?#]/)[0], metric);

  ensureGtag()("event", eventName, {
    ...rest,
    button_location: source,
    location: source,
    page: page.split(/[?#]/)[0],
    page_location: analyticsPageLocation(window.location.href),
    ...debugParams()
  });
}
