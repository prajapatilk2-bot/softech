"use client";

type GtagFn = (...args: unknown[]) => void;
type FbqFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    fbq?: FbqFn;
    dataLayer?: unknown[];
  }
}

export const CONSENT_KEY = "cookie-consent";
export type Consent = "accepted" | "declined";

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

/** Fire a GA4 / GTM event. No-op if the script isn't loaded (no ID set, or consent declined). */
export function trackGa(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", event, params);
  else if (window.dataLayer) window.dataLayer.push({ event, ...params }); // GTM-only setups
}

/** Fire a Meta Pixel event. `custom` uses trackCustom (for non-standard events). */
export function trackPixel(event: string, params?: Record<string, unknown>, custom = false) {
  if (typeof window === "undefined" || !window.fbq) return;
  window.fbq(custom ? "trackCustom" : "track", event, params);
}

export function trackLead() {
  trackPixel("Lead");
  trackGa("generate_lead");
}

export function trackWhatsAppClick() {
  trackGa("whatsapp_click");
  trackPixel("WhatsAppClick", undefined, true);
}
