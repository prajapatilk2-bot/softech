import { cache } from "react";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { DEFAULT_SETTINGS, PREVIEW_PRODUCTS, PREVIEW_SERVICES } from "@/lib/defaults";
import type { Product, Service, SiteSettings } from "@/types/database";

/** Merge DB row over defaults so null columns never blank out critical copy. */
function withDefaults(row: SiteSettings): SiteSettings {
  const merged = { ...row } as Record<string, unknown>;
  for (const key of [
    "company_name", "tagline", "hero_heading", "hero_subheading", "hero_cta_primary_text",
    "hero_cta_primary_url", "hero_cta_secondary_text", "hero_cta_secondary_url", "about_heading",
    "about_description", "seo_title", "seo_description",
  ] as const) {
    if (!row[key]) merged[key] = DEFAULT_SETTINGS[key];
  }
  return merged as SiteSettings;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured) return DEFAULT_SETTINGS;
  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[data] site_settings:", error.message);
  return data ? withDefaults(data) : DEFAULT_SETTINGS;
});

export const getActiveServices = cache(async (): Promise<Service[]> => {
  if (!isSupabaseConfigured) return PREVIEW_SERVICES;
  const { data, error } = await createPublicClient()
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) console.error("[data] services:", error.message);
  return data ?? [];
});

export const getActiveProducts = cache(async (): Promise<Product[]> => {
  if (!isSupabaseConfigured) return PREVIEW_PRODUCTS;
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) console.error("[data] products:", error.message);
  return data ?? [];
});
