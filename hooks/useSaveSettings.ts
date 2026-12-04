"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/actions/admin";
import type { SiteSettings } from "@/types/database";

/** Turn "" into null so empty inputs clear the column. */
export function nullify<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v]),
  ) as T;
}

/** Keys that are part of the original schema — always safe to save. */
const CORE_KEYS: (keyof SiteSettings)[] = [
  "company_name", "tagline", "logo_url", "favicon_url",
  "hero_heading", "hero_subheading",
  "hero_cta_primary_text", "hero_cta_primary_url",
  "hero_cta_secondary_text", "hero_cta_secondary_url", "hero_image_url",
  "about_heading", "about_description",
  "phone", "email", "whatsapp", "address",
  "linkedin_url", "twitter_url", "github_url", "instagram_url",
  "seo_title", "seo_description", "og_image_url", "canonical_url",
  "ga4_id", "gtm_id", "meta_pixel_id",
  "cookie_consent_enabled",
];

/** Keys added by migrations 005-007 — saved separately so a missing column never blocks the core save. */
const EXTENDED_KEYS: (keyof SiteSettings)[] = [
  // Migration 005
  "stat_1_value", "stat_1_label",
  "stat_2_value", "stat_2_label",
  "stat_3_value", "stat_3_label",
  "stat_4_value", "stat_4_label",
  // Migration 007
  "header_height", "logo_height",
];

function pick<T extends object>(obj: T, keys: (keyof T)[]): Partial<T> {
  const out: Partial<T> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out;
}

/**
 * Shared save logic for the single-row site_settings table (Settings, SEO, Tracking pages).
 * Core fields are saved first. Extended fields (stat_N columns) are saved separately and
 * silently skipped if migration 005 has not been run yet.
 */
export function useSaveSettings(initial: SiteSettings | null) {
  const [row, setRow] = useState<SiteSettings | null>(initial);
  const [saving, setSaving] = useState(false);

  async function save(patch: Partial<SiteSettings>, successMessage = "Changes saved"): Promise<boolean> {
    const prev = row;
    setSaving(true);
    setRow({ ...(prev ?? ({} as SiteSettings)), ...patch });

    const supabase = createClient();

    // ── 1. Save CORE fields (always present in schema) ──────────────────────
    const corePatch = pick(patch, CORE_KEYS.filter((k) => k in patch));
    let savedRow: SiteSettings | null = null;

    if (Object.keys(corePatch).length > 0) {
      const { data, error } = prev?.id
        ? await supabase.from("site_settings").update(corePatch).eq("id", prev.id).select().single()
        : await supabase.from("site_settings").insert(corePatch).select().single();

      if (error || !data) {
        setSaving(false);
        setRow(prev);
        toast.error(error?.message ?? "Could not save changes");
        return false;
      }
      savedRow = data as SiteSettings;
    }

    // ── 2. Save EXTENDED fields separately (gracefully skip if columns missing) ──
    const extPatch = pick(patch, EXTENDED_KEYS.filter((k) => k in patch));
    const rowId = savedRow?.id ?? prev?.id;

    if (Object.keys(extPatch).length > 0 && rowId) {
      const { data: extData, error: extError } = await supabase
        .from("site_settings")
        .update(extPatch)
        .eq("id", rowId)
        .select()
        .single();

      if (!extError && extData) {
        savedRow = extData as SiteSettings;
      }
      // If extError → columns don't exist yet (migration 005 pending); silently skip.
    }

    setSaving(false);
    const finalRow = savedRow ?? { ...(prev ?? ({} as SiteSettings)), ...patch };
    setRow(finalRow as SiteSettings);
    toast.success(successMessage);
    await revalidatePublic();
    return true;
  }

  return { row, saving, save };
}
