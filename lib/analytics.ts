/**
 * Google Tag Manager containers for 42xacademy.com. Both share one dataLayer,
 * so consent defaults and trackEvent() reach every container.
 * - GTM-MC68W5FS: original container (GA4 + custom events such as generate_lead)
 * - GTM-5J8F8S8M: Google Ads container (added December 2026)
 */
export const GTM_IDS = ["GTM-MC68W5FS", "GTM-5J8F8S8M"] as const;

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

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
}
