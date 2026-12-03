import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSiteSettings();
  const base = siteUrl(s.canonical_url);
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/admin/" }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
