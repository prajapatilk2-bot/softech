"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { nullify, useSaveSettings } from "@/hooks/useSaveSettings";
import { GA4_RE, GTM_RE, PIXEL_RE } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "./FormField";

export function TrackingForm({ initial }: { initial: SiteSettings | null }) {
  const { saving, save } = useSaveSettings(initial);
  const [ga4, setGa4] = useState(initial?.ga4_id ?? "");
  const [gtm, setGtm] = useState(initial?.gtm_id ?? "");
  const [pixel, setPixel] = useState(initial?.meta_pixel_id ?? "");
  const [consent, setConsent] = useState(initial?.cookie_consent_enabled ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const g = ga4.trim().toUpperCase();
    const t = gtm.trim().toUpperCase();
    const p = pixel.trim();
    const errs: Record<string, string> = {};
    if (g && !GA4_RE.test(g)) errs.ga4 = "Expected format: G-XXXXXXXXXX";
    if (t && !GTM_RE.test(t)) errs.gtm = "Expected format: GTM-XXXXXXX";
    if (p && !PIXEL_RE.test(p)) errs.pixel = "Meta Pixel IDs are numeric (8–20 digits)";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setGa4(g); setGtm(t);
    await save(nullify({ ga4_id: g, gtm_id: t, meta_pixel_id: p, cookie_consent_enabled: consent }), "Tracking settings saved");
  }

  const err = (k: string) => errors[k] && <p role="alert" className="text-xs text-danger">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>Changes take effect on next page load (the public site can take up to a minute to refresh).</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Tracking IDs</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <FormField label="Google Analytics 4 ID" htmlFor="ga4"><Input id="ga4" placeholder="G-XXXXXXXXXX" value={ga4} onChange={(e) => setGa4(e.target.value)} />{err("ga4")}</FormField>
            <FormField label="Google Tag Manager ID" htmlFor="gtm"><Input id="gtm" placeholder="GTM-XXXXXXX" value={gtm} onChange={(e) => setGtm(e.target.value)} />{err("gtm")}</FormField>
            <FormField label="Meta Pixel ID" htmlFor="pixel"><Input id="pixel" inputMode="numeric" placeholder="123456789012345" value={pixel} onChange={(e) => setPixel(e.target.value)} />{err("pixel")}</FormField>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between gap-4 pt-5 sm:pt-6">
            <div>
              <label htmlFor="consent" className="text-sm font-medium">Cookie consent banner</label>
              <p className="mt-0.5 text-xs text-muted">
                When on, tracking scripts load only after a visitor clicks Accept. When off, they load for everyone — check your local privacy laws (GDPR / ePrivacy).
              </p>
            </div>
            <Switch id="consent" checked={consent} onCheckedChange={setConsent} />
          </CardContent>
        </Card>
        <Button type="submit" disabled={saving}>{saving ? <><Loader2 className="animate-spin" /> Saving…</> : <><Save /> Save tracking settings</>}</Button>
      </div>

      <Card className="h-fit lg:col-span-2">
        <CardHeader><CardTitle>Where to find each ID</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm text-muted">
          <div><p className="font-medium text-foreground">Google Analytics 4</p><p>Admin → Data Streams → select your web stream → <em>Measurement ID</em> (starts with <code className="text-accent">G-</code>).</p></div>
          <div><p className="font-medium text-foreground">Google Tag Manager</p><p>Open your container → the ID shown at the top of the workspace (starts with <code className="text-accent">GTM-</code>).</p></div>
          <div><p className="font-medium text-foreground">Meta Pixel</p><p>Meta Events Manager → Data Sources → select your Pixel → the numeric <em>Pixel ID</em>.</p></div>
          <p className="border-t border-border pt-4">Events sent automatically: <code className="text-accent">generate_lead</code> / <code className="text-accent">Lead</code> on form submit, <code className="text-accent">whatsapp_click</code> / <code className="text-accent">WhatsAppClick</code> on WhatsApp clicks.</p>
        </CardContent>
      </Card>
    </form>
  );
}
