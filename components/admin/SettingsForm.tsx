"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { nullify, useSaveSettings } from "@/hooks/useSaveSettings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "./FormField";
import { ImageUpload } from "./ImageUpload";

// Hero fields → managed in Admin → Hero Slides
const KEYS = [
  "company_name", "tagline", "logo_url", "favicon_url",
  "header_height", "logo_height",
  "about_heading", "about_description",
  "stat_1_value", "stat_1_label",
  "stat_2_value", "stat_2_label",
  "stat_3_value", "stat_3_label",
  "stat_4_value", "stat_4_label",
  "phone", "email", "whatsapp", "address",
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
        <CardHeader>
          <CardTitle>Company</CardTitle>
          <CardDescription>Shown in the header, footer and structured data.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="Company name" htmlFor="company_name">
            <Input id="company_name" value={v.company_name} onChange={set("company_name")} required />
          </FormField>
          <FormField label="Tagline" htmlFor="tagline">
            <Input id="tagline" value={v.tagline} onChange={set("tagline")} />
          </FormField>
          <FormField label="Logo" hint="Leave empty to show the company name as gradient text.">
            <ImageUpload label="logo" value={v.logo_url} onChange={setVal("logo_url")} aspect="aspect-[3/1]" contain />
          </FormField>
          <FormField label="Favicon" hint="Square PNG or ICO, 32×32 or larger.">
            <ImageUpload label="favicon" value={v.favicon_url} onChange={setVal("favicon_url")} aspect="aspect-[3/1]" contain />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Header appearance</CardTitle>
          <CardDescription>
            Adjust the height of the navigation bar and the size of your logo on the site.
            Changes take effect immediately after saving.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Header bar height"
            htmlFor="header_height"
            hint="Taller header = larger logo area. Default: Normal (64px)."
          >
            <Select
              value={v.header_height || "64"}
              onValueChange={(val) => setV((s) => ({ ...s, header_height: val }))}
            >
              <SelectTrigger id="header_height" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="52">Compact (52px)</SelectItem>
                <SelectItem value="64">Normal (64px) — default</SelectItem>
                <SelectItem value="80">Large (80px)</SelectItem>
                <SelectItem value="96">Extra large (96px)</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Logo height"
            htmlFor="logo_height"
            hint="Height of your logo image. Default: Normal (32px)."
          >
            <Select
              value={v.logo_height || "32"}
              onValueChange={(val) => setV((s) => ({ ...s, logo_height: val }))}
            >
              <SelectTrigger id="logo_height" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24">Small (24px)</SelectItem>
                <SelectItem value="32">Normal (32px) — default</SelectItem>
                <SelectItem value="40">Medium (40px)</SelectItem>
                <SelectItem value="48">Large (48px)</SelectItem>
                <SelectItem value="56">Extra large (56px)</SelectItem>
                <SelectItem value="64">Max (64px)</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
          <CardDescription>The &quot;About Us&quot; section on the homepage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <FormField label="Heading" htmlFor="about_heading">
            <Input id="about_heading" value={v.about_heading} onChange={set("about_heading")} />
          </FormField>
          <FormField label="Description" htmlFor="about_description">
            <Textarea id="about_description" rows={6} value={v.about_description} onChange={set("about_description")} />
          </FormField>
          <div>
            <p className="mb-3 text-sm font-medium">Stats (shown below the description)</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {([1, 2, 3, 4] as const).map((n) => (
                <div key={n} className="glass flex gap-3 rounded-xl p-3">
                  <FormField label="Value" htmlFor={`stat_${n}_value`} className="flex-1">
                    <Input id={`stat_${n}_value`} value={(v as Record<string, string>)[`stat_${n}_value`]} onChange={set(`stat_${n}_value` as Key)} placeholder="10+" />
                  </FormField>
                  <FormField label="Label" htmlFor={`stat_${n}_label`} className="flex-1">
                    <Input id={`stat_${n}_label`} value={(v as Record<string, string>)[`stat_${n}_label`]} onChange={set(`stat_${n}_label` as Key)} placeholder="Years" />
                  </FormField>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact details</CardTitle>
          <CardDescription>Shown in the Contact section and footer.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="Phone" htmlFor="phone">
            <Input id="phone" type="tel" value={v.phone} onChange={set("phone")} />
          </FormField>
          <FormField label="Email" htmlFor="email">
            <Input id="email" type="email" value={v.email} onChange={set("email")} />
          </FormField>
          <FormField
            label="WhatsApp number"
            htmlFor="whatsapp"
            hint="Digits only, with country code (e.g. 919660049054). Leave empty to hide the WhatsApp button."
          >
            <Input id="whatsapp" inputMode="tel" value={v.whatsapp} onChange={set("whatsapp")} />
          </FormField>
          <FormField label="Address" htmlFor="address">
            <Input id="address" value={v.address} onChange={set("address")} />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social profiles</CardTitle>
          <CardDescription>
            Used in Google&apos;s structured data (JSON-LD) so search engines link your brand to official accounts.
            Manage the footer icon buttons in <strong>Admin → Social Links</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="LinkedIn URL" htmlFor="linkedin_url" hint="https://linkedin.com/company/…">
            <Input id="linkedin_url" type="url" value={v.linkedin_url} onChange={set("linkedin_url")} placeholder="https://linkedin.com/company/yourco" />
          </FormField>
          <FormField label="Twitter / X URL" htmlFor="twitter_url" hint="https://twitter.com/… or https://x.com/…">
            <Input id="twitter_url" type="url" value={v.twitter_url} onChange={set("twitter_url")} placeholder="https://twitter.com/yourhandle" />
          </FormField>
          <FormField label="GitHub URL" htmlFor="github_url">
            <Input id="github_url" type="url" value={v.github_url} onChange={set("github_url")} placeholder="https://github.com/yourorg" />
          </FormField>
          <FormField label="Instagram URL" htmlFor="instagram_url">
            <Input id="instagram_url" type="url" value={v.instagram_url} onChange={set("instagram_url")} placeholder="https://instagram.com/yourhandle" />
          </FormField>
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
