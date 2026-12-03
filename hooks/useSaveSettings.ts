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

/**
 * Shared save logic for the single-row site_settings table (Settings, SEO, Tracking pages).
 * Optimistic: local state updates immediately and rolls back if the write fails.
 */
export function useSaveSettings(initial: SiteSettings | null) {
  const [row, setRow] = useState<SiteSettings | null>(initial);
  const [saving, setSaving] = useState(false);

  async function save(patch: Partial<SiteSettings>, successMessage = "Changes saved"): Promise<boolean> {
    const prev = row;
    setSaving(true);
    setRow({ ...(prev ?? ({} as SiteSettings)), ...patch });

    const supabase = createClient();
    const { data, error } = prev?.id
      ? await supabase.from("site_settings").update(patch).eq("id", prev.id).select().single()
      : await supabase.from("site_settings").insert(patch).select().single();

    setSaving(false);
    if (error || !data) {
      setRow(prev);
      toast.error(error?.message ?? "Could not save changes");
      return false;
    }
    setRow(data);
    toast.success(successMessage);
    await revalidatePublic();
    return true;
  }

  return { row, saving, save };
}
