"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { HeroSlide } from "@/types/database";
import { revalidatePublic } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { FormField } from "./FormField";
import { ConfirmDelete } from "./ConfirmDelete";
import { ImageUpload } from "./ImageUpload";

type SlideFormData = {
  heading: string;
  subheading: string;
  image_url: string;
  cta_primary_text: string;
  cta_primary_url: string;
  cta_secondary_text: string;
  cta_secondary_url: string;
};

const EMPTY: SlideFormData = {
  heading: "",
  subheading: "",
  image_url: "",
  cta_primary_text: "",
  cta_primary_url: "",
  cta_secondary_text: "",
  cta_secondary_url: "",
};

function SlideForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: SlideFormData;
  onSave: (data: SlideFormData) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [v, setV] = useState<SlideFormData>(initial);
  const set = (k: keyof SlideFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));
  const setVal = (k: keyof SlideFormData) => (val: string | null) => setV((s) => ({ ...s, [k]: val ?? "" }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(v);
      }}
      className="space-y-4 rounded-xl border border-primary/30 bg-surface/60 p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Heading" htmlFor="sl-heading" className="sm:col-span-2">
          <Input id="sl-heading" value={v.heading} onChange={set("heading")} placeholder="e.g. We Build Software That Scales" />
        </FormField>
        <FormField label="Subheading" htmlFor="sl-sub" className="sm:col-span-2">
          <Textarea id="sl-sub" rows={3} value={v.subheading} onChange={set("subheading")} placeholder="Short description shown below heading…" />
        </FormField>
        <FormField label="Slide image" className="sm:col-span-2" hint="Leave empty to use the default abstract illustration.">
          <ImageUpload label="slide image" value={v.image_url} onChange={setVal("image_url")} />
        </FormField>
        <FormField label="Primary button text" htmlFor="sl-pt">
          <Input id="sl-pt" value={v.cta_primary_text} onChange={set("cta_primary_text")} placeholder="e.g. Get Started" />
        </FormField>
        <FormField label="Primary button URL" htmlFor="sl-pu" hint="#contact or https://…">
          <Input id="sl-pu" value={v.cta_primary_url} onChange={set("cta_primary_url")} placeholder="#contact" />
        </FormField>
        <FormField label="Secondary button text" htmlFor="sl-st">
          <Input id="sl-st" value={v.cta_secondary_text} onChange={set("cta_secondary_text")} placeholder="e.g. View Work" />
        </FormField>
        <FormField label="Secondary button URL" htmlFor="sl-su">
          <Input id="sl-su" value={v.cta_secondary_url} onChange={set("cta_secondary_url")} placeholder="#products" />
        </FormField>
      </div>
      <div className="flex justify-end gap-3 border-t border-border pt-4">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
          <X /> Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? <><Loader2 className="animate-spin" /> Saving…</> : "Save slide"}
        </Button>
      </div>
    </form>
  );
}

function toForm(sl: HeroSlide): SlideFormData {
  return {
    heading: sl.heading ?? "",
    subheading: sl.subheading ?? "",
    image_url: sl.image_url ?? "",
    cta_primary_text: sl.cta_primary_text ?? "",
    cta_primary_url: sl.cta_primary_url ?? "",
    cta_secondary_text: sl.cta_secondary_text ?? "",
    cta_secondary_url: sl.cta_secondary_url ?? "",
  };
}

function nullify(d: SlideFormData) {
  return Object.fromEntries(
    Object.entries(d).map(([k, v]) => [k, typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v]),
  );
}

export function HeroSlidesManager({ initial }: { initial: HeroSlide[] }) {
  const supabase = createClient();
  const [slides, setSlides] = useState<HeroSlide[]>(initial);
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<HeroSlide | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function add(data: SlideFormData) {
    setSaving(true);
    const { data: row, error } = await supabase
      .from("hero_slides")
      .insert({ ...nullify(data), sort_order: slides.length, active: true } as any)
      .select()
      .single();
    setSaving(false);
    if (error || !row) return void toast.error(error?.message ?? "Could not add slide");
    setSlides((s) => [...s, row as HeroSlide]);
    setAdding(false);
    toast.success("Slide added");
    await revalidatePublic();
  }

  async function update(id: string, data: SlideFormData) {
    setSaving(true);
    const { data: row, error } = await supabase.from("hero_slides").update(nullify(data) as any).eq("id", id).select().single();
    setSaving(false);
    if (error || !row) return void toast.error(error?.message ?? "Could not update slide");
    setSlides((s) => s.map((sl) => (sl.id === id ? (row as HeroSlide) : sl)));
    setEditId(null);
    toast.success("Slide updated");
    await revalidatePublic();
  }

  async function del() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await supabase.from("hero_slides").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (error) return void toast.error(error.message);
    setSlides((s) => s.filter((sl) => sl.id !== toDelete.id));
    setToDelete(null);
    toast.success("Slide deleted");
    await revalidatePublic();
  }

  async function toggleActive(id: string, current: boolean) {
    setTogglingId(id);
    const { data: row, error } = await supabase.from("hero_slides").update({ active: !current } as any).eq("id", id).select().single();
    setTogglingId(null);
    if (error || !row) return void toast.error(error?.message ?? "Could not update slide");
    setSlides((s) => s.map((sl) => (sl.id === id ? (row as HeroSlide) : sl)));
    toast.success(!current ? "Slide activated" : "Slide hidden");
    await revalidatePublic();
  }

  async function move(id: string, dir: -1 | 1) {
    const idx = slides.findIndex((s) => s.id === id);
    const next = idx + dir;
    if (next < 0 || next >= slides.length) return;
    const updated = [...slides];
    [updated[idx], updated[next]] = [updated[next], updated[idx]];
    // Reassign sort_order
    const patched = updated.map((sl, i) => ({ ...sl, sort_order: i }));
    setSlides(patched);
    // Persist
    await Promise.all(
      patched.map((sl) => supabase.from("hero_slides").update({ sort_order: sl.sort_order }).eq("id", sl.id)),
    );
    await revalidatePublic();
  }

  return (
    <div className="space-y-4">
      {slides.length === 0 && !adding && (
        <Card className="p-10 text-center text-sm text-muted">
          No slides yet. Add your first slide — until then the hero uses your Settings content.
        </Card>
      )}

      {slides.map((sl, i) => (
        <Card key={sl.id} className="overflow-hidden">
          {editId === sl.id ? (
            <CardContent className="pt-5">
              <SlideForm
                initial={toForm(sl)}
                onSave={(d) => update(sl.id, d)}
                onCancel={() => setEditId(null)}
                saving={saving}
              />
            </CardContent>
          ) : (
            <div className="flex items-center gap-3 p-4">
              <div className="flex shrink-0 flex-col gap-1">
                <button onClick={() => move(sl.id, -1)} disabled={i === 0} aria-label="Move up" className="rounded p-0.5 hover:bg-border/50 disabled:opacity-25">
                  <ChevronUp className="size-4" />
                </button>
                <button onClick={() => move(sl.id, 1)} disabled={i === slides.length - 1} aria-label="Move down" className="rounded p-0.5 hover:bg-border/50 disabled:opacity-25">
                  <ChevronDown className="size-4" />
                </button>
              </div>

              {sl.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sl.image_url} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="size-14 shrink-0 rounded-lg bg-gradient-to-br from-primary/30 to-accent/20" />
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{sl.heading || <span className="text-muted italic">No heading</span>}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${sl.active ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-border text-muted"}`}>
                    {sl.active ? "Active" : "Hidden"}
                  </span>
                </div>
                {sl.subheading && <p className="mt-0.5 truncate text-xs text-muted">{sl.subheading}</p>}
                <p className="mt-1 text-[11px] text-muted/60">Slide {i + 1}</p>
              </div>

              <div className="flex shrink-0 gap-1">
                <Button
                  size="icon" variant="ghost" className="size-9"
                  onClick={() => toggleActive(sl.id, sl.active)}
                  disabled={togglingId === sl.id}
                  aria-label={sl.active ? "Hide slide" : "Show slide"}
                  title={sl.active ? "Hide from site" : "Show on site"}
                >
                  {togglingId === sl.id
                    ? <Loader2 className="size-4 animate-spin" />
                    : sl.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
                <Button size="icon" variant="ghost" className="size-9" onClick={() => setEditId(sl.id)} aria-label="Edit">
                  <Pencil className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" className="size-9 hover:text-danger" onClick={() => setToDelete(sl)} aria-label="Delete">
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      ))}

      {adding ? (
        <SlideForm initial={EMPTY} onSave={add} onCancel={() => setAdding(false)} saving={saving} />
      ) : (
        <Button variant="outline" className="w-full" onClick={() => setAdding(true)}>
          <Plus /> Add slide
        </Button>
      )}

      <ConfirmDelete
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this slide?"
        description="The slide will be removed from the homepage carousel immediately."
        onConfirm={del}
        busy={deleting}
      />
    </div>
  );
}
