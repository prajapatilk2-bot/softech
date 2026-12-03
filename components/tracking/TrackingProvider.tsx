"use client";

import { useEffect, useState } from "react";
import { CONSENT_KEY, getConsent, type Consent } from "@/lib/analytics";
import { GoogleAnalytics } from "./GoogleAnalytics";
import { GoogleTagManager } from "./GoogleTagManager";
import { MetaPixel } from "./MetaPixel";
import { CookieBanner } from "./CookieBanner";

type Props = {
  ga4Id?: string | null;
  gtmId?: string | null;
  pixelId?: string | null;
  consentEnabled: boolean;
};

/**
 * Loads GA4 / GTM / Meta Pixel. When cookie consent is enabled, nothing loads
 * until the visitor clicks Accept (localStorage flag), and "Decline" never loads them.
 */
export function TrackingProvider({ ga4Id, gtmId, pixelId, consentEnabled }: Props) {
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => {
    setConsent(getConsent());
    setReady(true);
  }, []);

  function choose(c: Consent) {
    try {
      localStorage.setItem(CONSENT_KEY, c);
    } catch {
      /* storage blocked — still honour the choice for this page view */
    }
    setConsent(c);
  }

  if (!ready) return null;
  const allowed = !consentEnabled || consent === "accepted";

  return (
    <>
      {allowed && (
        <>
          {gtmId && <GoogleTagManager id={gtmId} />}
          {ga4Id && <GoogleAnalytics id={ga4Id} />}
          {pixelId && <MetaPixel id={pixelId} />}
        </>
      )}
      {consentEnabled && consent === null && <CookieBanner onChoose={choose} />}
    </>
  );
}
