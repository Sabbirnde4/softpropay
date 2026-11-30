// Lightweight analytics wrapper for Meta Pixel (fbq) + GA4 (gtag).
// IDs are read from siteConfig.analytics — leave empty to disable.
import { siteConfig } from "@/config/siteConfig";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    __dgsAnalyticsLoaded?: boolean;
  }
}

const CURRENCY = "BDT";

export function gaId() {
  return siteConfig.analytics?.ga4MeasurementId || "";
}
export function pixelId() {
  return siteConfig.analytics?.metaPixelId || "";
}

/** Inject GA4 + Meta Pixel scripts once (client-only). Safe to call repeatedly. */
export function loadAnalytics() {
  if (typeof window === "undefined") return;
  if (window.__dgsAnalyticsLoaded) return;
  window.__dgsAnalyticsLoaded = true;

  const ga = gaId();
  const px = pixelId();

  // ---- GA4 ----
  if (ga) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${ga}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", ga, { send_page_view: false });
  }

  // ---- Meta Pixel ----
  if (px) {
    /* eslint-disable */
    // @ts-ignore
    !(function (f: any, b, e, v, n?: any, t?: any, s?: any) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq?.("init", px);
    window.fbq?.("track", "PageView");
  }
}

export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const utm = {
    utm_source: params.get("utm_source") || undefined,
    utm_medium: params.get("utm_medium") || undefined,
    utm_campaign: params.get("utm_campaign") || undefined,
    utm_content: params.get("utm_content") || undefined,
  };
  const ga = gaId();
  if (ga && window.gtag) {
    window.gtag("event", "page_view", {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
      ...utm,
    });
  }
  if (pixelId() && window.fbq) window.fbq("track", "PageView");
}

type Item = { id: string; name: string; price: number; quantity?: number; category?: string; brand?: string };

function contents(items: Item[]) {
  return items.map((i) => ({ id: i.id, quantity: i.quantity ?? 1, item_price: i.price }));
}
function valueOf(items: Item[]) {
  return items.reduce((sum, i) => sum + i.price * (i.quantity ?? 1), 0);
}

export function trackViewItem(item: Item) {
  const value = item.price;
  if (window.gtag && gaId()) {
    window.gtag("event", "view_item", {
      currency: CURRENCY,
      value,
      items: [{ item_id: item.id, item_name: item.name, item_brand: item.brand, item_category: item.category, price: item.price }],
    });
  }
  if (window.fbq && pixelId()) {
    window.fbq("track", "ViewContent", {
      content_ids: [item.id],
      content_name: item.name,
      content_type: "product",
      value,
      currency: CURRENCY,
    });
  }
}

export function trackAddToCart(item: Item) {
  const value = item.price * (item.quantity ?? 1);
  if (window.gtag && gaId()) {
    window.gtag("event", "add_to_cart", {
      currency: CURRENCY,
      value,
      items: [{ item_id: item.id, item_name: item.name, item_brand: item.brand, item_category: item.category, price: item.price, quantity: item.quantity ?? 1 }],
    });
  }
  if (window.fbq && pixelId()) {
    window.fbq("track", "AddToCart", {
      content_ids: [item.id],
      content_name: item.name,
      content_type: "product",
      value,
      currency: CURRENCY,
    });
  }
}

export function trackBeginCheckout(items: Item[]) {
  const value = valueOf(items);
  if (window.gtag && gaId()) {
    window.gtag("event", "begin_checkout", {
      currency: CURRENCY,
      value,
      items: items.map((i) => ({ item_id: i.id, item_name: i.name, item_brand: i.brand, item_category: i.category, price: i.price, quantity: i.quantity ?? 1 })),
    });
  }
  if (window.fbq && pixelId()) {
    window.fbq("track", "InitiateCheckout", {
      content_ids: items.map((i) => i.id),
      contents: contents(items),
      num_items: items.reduce((n, i) => n + (i.quantity ?? 1), 0),
      value,
      currency: CURRENCY,
    });
  }
}

export function trackPurchase(opts: { transactionId: string; value: number; items: Item[]; coupon?: string | null }) {
  if (window.gtag && gaId()) {
    window.gtag("event", "purchase", {
      transaction_id: opts.transactionId,
      currency: CURRENCY,
      value: opts.value,
      coupon: opts.coupon ?? undefined,
      items: opts.items.map((i) => ({ item_id: i.id, item_name: i.name, item_brand: i.brand, item_category: i.category, price: i.price, quantity: i.quantity ?? 1 })),
    });
  }
  if (window.fbq && pixelId()) {
    window.fbq("track", "Purchase", {
      content_ids: opts.items.map((i) => i.id),
      contents: contents(opts.items),
      value: opts.value,
      currency: CURRENCY,
    });
  }
}
