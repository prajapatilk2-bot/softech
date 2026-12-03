"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { nullify, useSaveSettings } from "@/hooks/useSaveSettings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { FormField } from "./FormField";
import { ImageUpload } from "./ImageUpload";

const KEYS = [
  "company_name", "tagline", "logo_url", "favicon_url", "hero_heading", "hero_subheading",
  "hero_cta_primary_text", "hero_cta_primary_url", "hero_cta_secondary_text", "hero_cta_secondary_url",
  "hero_image_url", "about_heading", "about_description", "phone", "email", "whatsapp", "address",
  "linkedin_url", "twitter_url", "github_url", "instagram_url",
] as const;
type Key = (typeof KEYS)[number];
type Values = Record<Key, string>;

function pick(row: SiteSettings | null): Values {
  return Object.fromEntries(KEYS.map((k) => [k, (row?.[k] as string | null) ?? ""])) as Values;
}

export function SettingsForm({ initial }: { initial: SiteSettings | null }) {
  const { row, saving, save } = useSaveSettings(initial);
  const [v, setV] = useState<Values>(() => pick(initial));
  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));
  const setVal = (k: Key) => (val: string | null) => setV((s) => ({ ...s, [k]: val ?? "" }));

  const saved = pick(row);
  const dirty = KEYS.some((k) => v[k].trim() !== saved[k].trim());

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await save(nullify(v), "Settings saved");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 pb-24">
      <Card>
        <CardHeader><CardTitle>Company</CardTitle><CardDescription>Shown in the header, footer and structured data.</CardDescription></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="Company name" htmlFor="company_name"><Input id="company_name" value={v.company_name} onChange={set("company_name")} required /></FormField>
          <FormField label="Tagline" htmlFor="tagline"><Input id="tagline" value={v.tagline} onChange={set("tagline")} /></FormField>
          <FormField label="Logo" hint="Leave empty to show the company name as gradient text."><ImageUpload label="logo" value={v.logo_url} onChange={setVal("logo_url")} aspect="aspect-[3/1]" contain /></FormField>
          <FormField label="Favicon" hint="Square PNG or ICO, 32×32 or larger."><ImageUpload label="favicon" value={v.favicon_url} onChange={setVal("favicon_url")} aspect="aspect-[3/1]" contain /></FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Hero</CardTitle><CardDescription>The first thing visitors see.</CardDescription></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="Heading" htmlFor="hero_heading" className="sm:col-span-2"><Input id="hero_heading" value={v.hero_heading} onChange={set("hero_heading")} /></FormField>
          <FormField label="Subheading" htmlFor="hero_subheading" className="sm:col-span-2"><Textarea id="hero_subheading" rows={3} value={v.hero_subheading} onChange={set("hero_subheading")} /></FormField>
          <FormField label="Primary button text" htmlFor="hero_cta_primary_text"><Input id="hero_cta_primary_text" value={v.hero_cta_primary_text} onChange={set("hero_cta_primary_text")} /></FormField>
          <FormField label="Primary button URL" htmlFor="hero_cta_primary_url" hint="e.g. #contact or https://…"><Input id="hero_cta_primary_url" value={v.hero_cta_primary_url} onChange={set("hero_cta_primary_url")} /></FormField>
          <FormField label="Secondary button text" htmlFor="hero_cta_secondary_text"><Input id="hero_cta_secondary_text" value={v.hero_cta_secondary_text} onChange={set("hero_cta_secondary_text")} /></FormField>
          <FormField label="Secondary button URL" htmlFor="hero_cta_secondary_url"><Input id="hero_cta_secondary_url" value={v.hero_cta_secondary_url} onChange={set("hero_cta_secondary_url")} /></FormField>
          <FormField label="Hero image" hint="Optional. An abstract illustration is shown when empty." className="sm:col-span-2"><ImageUpload label="hero image" value={v.hero_image_url} onChange={setVal("hero_image_url")} /></FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>About</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <FormField label="Heading" htmlFor="about_heading"><Input id="about_heading" value={v.about_heading} onChange={set("about_heading")} /></FormField>
          <FormField label="Description" htmlFor="about_description"><Textarea id="about_description" rows={6} value={v.about_description} onChange={set("about_description")} /></FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Contact details</CardTitle></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="Phone" htmlFor="phone"><Input id="phone" type="tel" value={v.phone} onChange={set("phone")} /></FormField>
          <FormField label="Email" htmlFor="email"><Input id="email" type="email" value={v.email} onChange={set("email")} /></FormField>
          <FormField label="WhatsApp number" htmlFor="whatsapp" hint="International format, digits only (e.g. 15551234567). Leave empty to hide the WhatsApp button."><Input id="whatsapp" inputMode="tel" value={v.whatsapp} onChange={set("whatsapp")} /></FormField>
          <FormField label="Address" htmlFor="address"><Input id="address" value={v.address} onChange={set("address")} /></FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Social links</CardTitle></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="LinkedIn" htmlFor="linkedin_url"><Input id="linkedin_url" type="url" placeholder="https://" value={v.linkedin_url} onChange={set("linkedin_url")} /></FormField>
          <FormField label="Twitter / X" htmlFor="twitter_url"><Input id="twitter_url" type="url" placeholder="https://" value={v.twitter_url} onChange={set("twitter_url")} /></FormField>
          <FormField label="GitHub" htmlFor="github_url"><Input id="github_url" type="url" placeholder="https://" value={v.github_url} onChange={set("github_url")} /></FormField>
          <FormField label="Instagram" htmlFor="instagram_url"><Input id="instagram_url" type="url" placeholder="https://" value={v.instagram_url} onChange={set("instagram_url")} /></FormField>
        </CardContent>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/85 px-4 py-3 backdrop-blur-xl lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-3">
          <span className="text-sm text-muted">{dirty ? "Unsaved changes" : "All changes saved"}</span>
          <Button type="submit" disabled={saving || !dirty}>
            {saving ? <><Loader2 className="animate-spin" /> Saving…</> : <><Save /> Save changes</>}
          </Button>
        </div>
      </div>
    </form>
  );
}
