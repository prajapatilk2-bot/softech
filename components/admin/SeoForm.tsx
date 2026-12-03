"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { nullify, useSaveSettings } from "@/hooks/useSaveSettings";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { FormField } from "./FormField";
import { ImageUpload } from "./ImageUpload";

export function SeoForm({ initial }: { initial: SiteSettings | null }) {
  const { saving, save } = useSaveSettings(initial);
  const [title, setTitle] = useState(initial?.seo_title ?? "");
  const [description, setDescription] = useState(initial?.seo_description ?? "");
  const [canonical, setCanonical] = useState(initial?.canonical_url ?? "");
  const [og, setOg] = useState<string | null>(initial?.og_image_url ?? null);
  const [urlError, setUrlError] = useState<string | null>(null);

  const len = description.length;
  const over = len > 160;
  const host = (() => {
    try { return new URL(canonical || "https://yourdomain.com").host; } catch { return "yourdomain.com"; }
  })();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (canonical.trim()) {
      try {
        const u = new URL(canonical.trim());
        if (!/^https?:$/.test(u.protocol)) throw new Error();
      } catch {
        setUrlError("Enter a full URL such as https://yourdomain.com");
        return;
      }
    }
    setUrlError(null);
    await save(nullify({ seo_title: title, seo_description: description, canonical_url: canonical.replace(/\/+$/, ""), og_image_url: og }), "SEO settings saved");
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader><CardTitle>Meta tags</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <FormField label="Page title" htmlFor="seo_title" hint={`${title.length} characters — aim for under 60.`}>
            <Input id="seo_title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </FormField>
          <FormField label="Meta description" htmlFor="seo_description"
            hint={
              <span className={cn("inline-flex items-center gap-1", over && "font-medium text-amber-400")}>
                {over && <AlertTriangle className="size-3" />} {len}/160 characters{over && " — Google may truncate this"}
              </span>
            }>
            <Textarea id="seo_description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <FormField label="Canonical URL" htmlFor="canonical_url" hint="Your production domain. Also used as the base for the sitemap and Open Graph URLs.">
            <Input id="canonical_url" type="url" placeholder="https://yourdomain.com" value={canonical} onChange={(e) => setCanonical(e.target.value)} aria-invalid={!!urlError} />
            {urlError && <p role="alert" className="mt-1 text-xs text-danger">{urlError}</p>}
          </FormField>
          <FormField label="Open Graph image" hint="Shown when the link is shared. Recommended 1200×630."><ImageUpload label="Open Graph image" value={og} onChange={setOg} aspect="aspect-[1200/630]" /></FormField>
          <Button type="submit" disabled={saving}>{saving ? <><Loader2 className="animate-spin" /> Saving…</> : <><Save /> Save SEO settings</>}</Button>
        </CardContent>
      </Card>

      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader><CardTitle>Google preview</CardTitle><CardDescription>Approximation of a search result.</CardDescription></CardHeader>
          <CardContent>
            <div className="rounded-xl bg-white p-4 font-sans text-left">
              <p className="truncate text-xs text-[#202124]">{host}</p>
              <p className="mt-1 line-clamp-2 text-[19px] leading-snug text-[#1a0dab]">{title || "Page title"}</p>
              <p className="mt-1 line-clamp-3 text-sm leading-snug text-[#4d5156]">{description || "Meta description will appear here."}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Social card</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="flex aspect-[1200/630] items-center justify-center bg-border/40 text-xs text-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {og ? <img src={og} alt="" className="h-full w-full object-cover" /> : "No image"}
              </div>
              <div className="space-y-0.5 p-3">
                <p className="text-[11px] uppercase text-muted">{host}</p>
                <p className="truncate text-sm font-semibold">{title || "Page title"}</p>
                <p className="line-clamp-2 text-xs text-muted">{description}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
