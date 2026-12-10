/**
 * Google Tag Manager containers for 42xacademy.com. Both share one dataLayer,
 * so consent defaults and trackEvent() reach every container.
 * - GTM-MC68W5FS: original container (GA4 + custom events such as generate_lead)
 * - GTM-5J8F8S8M: Google Ads container (added December 2026)
 */
export const GTM_IDS = ["GTM-MC68W5FS", "GTM-5J8F8S8M"] as const;

type DataLayerWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  fbq?: (...args: unknown[]) => void;
};

/**
 * Fire an analytics event into the GTM dataLayer.
 * In GTM, create a "Custom Event" trigger with the same event name
 * (e.g. `cta_click`, `generate_lead`) and send it to GA4.
 *
 * Never pass personal data (name, email, phone) in `props`.
 */
export function trackEvent(
  name: string,
  props?: Record<string, string>,
): void {
  if (typeof window === "undefined") return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: name, ...props });
  trackMeta(w, name, props);
}

/**
 * Mirror lead signals to the Meta Pixel so Meta ads can optimise for leads.
 * fbq only exists once marketing consent has loaded the Pixel (lib/consent.ts),
 * and a revoked consent stops it sending, so this respects the visitor's choice.
 * Only non-personal labels are sent.
 */
function trackMeta(
  w: DataLayerWindow,
  name: string,
  props?: Record<string, string>,
): void {
  if (!w.fbq) return;
  if (name === "generate_lead") {
    w.fbq("track", "Lead", {
      content_name: props?.course || "general",
      content_category: props?.form || "form",
    });
  }
}

/**
 * Send a Meta "Contact" event for every click on a WhatsApp link
 * (floating button, sticky bar, course pages, footer, Pune page).
 * One delegated listener covers links that don't call trackEvent().
 * Returns a cleanup function.
 */
export function watchWhatsAppClicks(): () => void {
  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]');
    if (!link) return;
    const w = window as DataLayerWindow;
    w.fbq?.("track", "Contact", {
      content_name: "whatsapp",
      content_category: window.location.pathname,
    });
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
