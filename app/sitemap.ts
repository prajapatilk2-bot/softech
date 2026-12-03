import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await getSiteSettings();
  const base = siteUrl(s.canonical_url);
  const now = new Date();
  return [
    { url: base, lastModified: s.updated_at ? new Date(s.updated_at) : now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
