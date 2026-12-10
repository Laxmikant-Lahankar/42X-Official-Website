/**
 * Cookie consent: stored choice, Google Consent Mode updates and the Meta Pixel.
 *
 * Defaults (before a visitor chooses) are set inline in app/layout.tsx:
 *  - Google tags: denied in the EEA, UK and Switzerland (by Google's IP region),
 *    granted elsewhere.
 *  - Meta Pixel: loaded only with consent, or by default outside Europe
 *    (Europe detected by browser time zone, which errs on the side of caution).
 */

export const CONSENT_KEY = "42x_consent";
export const CONSENT_EVENT = "42x:consent";
export const OPEN_SETTINGS_EVENT = "42x:open-cookie-settings";
const META_PIXEL_ID = "1832044461467075"; // 42X Academy portfolio dataset (Dec 2026)

/** EEA + UK + Switzerland, used for Google Consent Mode region defaults. */
export const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

export type Consent = { analytics: boolean; marketing: boolean };

type ConsentWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

// Fallback when storage is blocked (private mode): remember for this page view.
let memoryRaw: string | null = null;

export function readConsentRaw(): string | null {
  try {
    return localStorage.getItem(CONSENT_KEY) ?? memoryRaw;
  } catch {
    return memoryRaw;
  }
}

export function parseConsent(raw: string | null): Consent | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(raw);
    if (c && c.v === 1) return { analytics: !!c.analytics, marketing: !!c.marketing };
  } catch {}
  return null;
}

export function subscribeConsent(cb: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function saveConsent(c: Consent): void {
  const raw = JSON.stringify({ v: 1, ...c, ts: Date.now() });
  memoryRaw = raw;
  try {
    localStorage.setItem(CONSENT_KEY, raw);
  } catch {}
  updateGoogleConsent(c);
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function updateGoogleConsent(c: Consent): void {
  const w = window as ConsentWindow;
  const a = c.analytics ? "granted" : "denied";
  const m = c.marketing ? "granted" : "denied";
  w.gtag?.("consent", "update", {
    analytics_storage: a,
    ad_storage: m,
    ad_user_data: m,
    ad_personalization: m,
  });
}

/** True when the browser's time zone is in Europe (over-inclusive on purpose). */
export function isLikelyEurope(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return (
      tz.startsWith("Europe/") ||
      ["Atlantic/Reykjavik", "Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores", "Atlantic/Faroe", "Arctic/Longyearbyen"].includes(tz)
    );
  } catch {
    return true;
  }
}

/** Marketing allowed? Stored choice wins; otherwise the regional default. */
export function marketingAllowed(c: Consent | null): boolean {
  return c ? c.marketing : !isLikelyEurope();
}

export function loadMetaPixel(): void {
  const w = window as ConsentWindow;
  if (w.fbq) {
    w.fbq("consent", "grant");
    return;
  }
  /* eslint-disable */
  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s.parentNode!.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  /* eslint-enable */
  w.fbq!("init", META_PIXEL_ID);
  w.fbq!("track", "PageView");
}

export function revokeMetaPixel(): void {
  (window as ConsentWindow).fbq?.("consent", "revoke");
}

export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
