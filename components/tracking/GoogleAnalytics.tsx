import Script from "next/script";
import { GA4_RE } from "@/lib/utils";

export function GoogleAnalytics({ id }: { id: string }) {
  if (!GA4_RE.test(id)) return null; // IDs are interpolated into inline JS — only allow the exact format
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
