import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { OrganizationJsonLd } from "next-seo";
import { getSiteSettings } from "@/lib/data";
import { safeUrl, siteUrl } from "@/lib/utils";
import { TrackingProvider } from "@/components/tracking/TrackingProvider";
import { GoogleTagManagerNoScript } from "@/components/tracking/GoogleTagManager";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const base = siteUrl(s.canonical_url);
  const title = s.seo_title || s.company_name || "";
  const description = s.seo_description || undefined;
  const ogImage = s.og_image_url || s.hero_image_url || undefined;

  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: { canonical: base },
    icons: s.favicon_url ? { icon: s.favicon_url, apple: s.favicon_url } : undefined,
    openGraph: {
      type: "website",
      url: base,
      siteName: s.company_name ?? undefined,
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSiteSettings();
  const base = siteUrl(s.canonical_url);
  const consentEnabled = s.cookie_consent_enabled ?? true;
  const sameAs = [s.linkedin_url, s.twitter_url, s.github_url, s.instagram_url]
    .map(safeUrl)
    .filter((u): u is string => !!u && u.startsWith("http"));

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Apply saved theme before paint (dark is the default). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.add("light")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh antialiased">
        {!consentEnabled && s.gtm_id && <GoogleTagManagerNoScript id={s.gtm_id} />}
        {children}
        <OrganizationJsonLd
          name={s.company_name ?? "Company"}
          url={base}
          logo={s.logo_url ?? undefined}
          description={s.seo_description ?? undefined}
          email={s.email ?? undefined}
          telephone={s.phone ?? undefined}
          sameAs={sameAs.length ? sameAs : undefined}
        />
        <TrackingProvider
          ga4Id={s.ga4_id}
          gtmId={s.gtm_id}
          pixelId={s.meta_pixel_id}
          consentEnabled={consentEnabled}
        />
      </body>
    </html>
  );
}
