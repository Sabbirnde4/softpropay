// Capture and persist marketing attribution (UTM + referrer + in-app source).
// Used to attribute orders coming from Facebook, Instagram, Telegram, TikTok, etc.
const LS_KEY = "dgs-attribution";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid", "ttclid"] as const;

export type Attribution = {
  source: string; // normalized: facebook | instagram | telegram | tiktok | google | direct | ...
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
  fbclid?: string;
  gclid?: string;
  ttclid?: string;
  referrer?: string;
  landing?: string;
  firstSeenAt: string;
};

function detectSource(params: URLSearchParams, referrer: string, ua: string): string {
  const utm = params.get("utm_source")?.toLowerCase();
  if (utm) return utm;
  if (params.get("fbclid")) return "facebook";
  if (params.get("gclid")) return "google";
  if (params.get("ttclid")) return "tiktok";
  const uaL = ua.toLowerCase();
  if (/instagram/.test(uaL)) return "instagram";
  if (/fbav|fban|fb_iab|fbios/.test(uaL)) return "facebook";
  if (/tiktok/.test(uaL)) return "tiktok";
  if (/telegram/.test(uaL)) return "telegram";
  if (referrer) {
    try {
      const h = new URL(referrer).hostname.replace(/^www\./, "");
      if (/facebook|fb\.me|fb\.com/.test(h)) return "facebook";
      if (/instagram/.test(h)) return "instagram";
      if (/t\.me|telegram/.test(h)) return "telegram";
      if (/tiktok/.test(h)) return "tiktok";
      if (/google/.test(h)) return "google";
      if (/youtube/.test(h)) return "youtube";
      if (/twitter|x\.com/.test(h)) return "twitter";
      return h;
    } catch { /* ignore */ }
  }
  return "direct";
}

export function captureAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    const existing = localStorage.getItem(LS_KEY);
    const params = new URLSearchParams(window.location.search);
    const hasUtm = KEYS.some((k) => params.get(k));
    if (existing && !hasUtm) return JSON.parse(existing) as Attribution;

    const source = detectSource(params, document.referrer, navigator.userAgent);
    const att: Attribution = {
      source,
      medium: params.get("utm_medium") || undefined,
      campaign: params.get("utm_campaign") || undefined,
      content: params.get("utm_content") || undefined,
      term: params.get("utm_term") || undefined,
      fbclid: params.get("fbclid") || undefined,
      gclid: params.get("gclid") || undefined,
      ttclid: params.get("ttclid") || undefined,
      referrer: document.referrer || undefined,
      landing: window.location.pathname + window.location.search,
      firstSeenAt: new Date().toISOString(),
    };
    localStorage.setItem(LS_KEY, JSON.stringify(att));
    return att;
  } catch {
    return null;
  }
}

export function getAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

/** Append utm params to an outgoing share URL so we can measure viral loops. */
export function withUtm(url: string, source: string, medium = "social", campaign = "share"): string {
  try {
    const u = new URL(url);
    u.searchParams.set("utm_source", source);
    u.searchParams.set("utm_medium", medium);
    u.searchParams.set("utm_campaign", campaign);
    return u.toString();
  } catch {
    return url;
  }
}

/** Detect Instagram / Facebook / TikTok in-app browsers (where deep links + payments misbehave). */
export function detectInAppBrowser(): "instagram" | "facebook" | "tiktok" | "line" | null {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent || "";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAV|FBAN|FB_IAB|FBIOS/i.test(ua)) return "facebook";
  if (/TikTok|Bytedance/i.test(ua)) return "tiktok";
  if (/Line\//i.test(ua)) return "line";
  return null;
}
