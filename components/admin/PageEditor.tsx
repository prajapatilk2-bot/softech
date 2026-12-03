"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, ArrowLeft, Eye, EyeOff, Globe, GlobeLock } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Page } from "@/types/database";
import { revalidatePublic } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { FormField } from "./FormField";
import { ImageUpload } from "./ImageUpload";
import { RichTextEditor } from "./RichTextEditor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
        checked ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted hover:text-foreground"
      }`}
    >
      {checked ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
      {label}
    </button>
  );
}

type FormState = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  cover_image_url: string;
  meta_title: string;
  meta_description: string;
  show_in_header: boolean;
  show_in_footer: boolean;
  header_order: number;
  footer_order: number;
  published: boolean;
};

function init(page: Page | null): FormState {
  return {
    title: page?.title ?? "",
    slug: page?.slug ?? "",
    content: page?.content ?? "",
    excerpt: page?.excerpt ?? "",
    cover_image_url: page?.cover_image_url ?? "",
    meta_title: page?.meta_title ?? "",
    meta_description: page?.meta_description ?? "",
    show_in_header: page?.show_in_header ?? false,
    show_in_footer: page?.show_in_footer ?? true,
    header_order: page?.header_order ?? 0,
    footer_order: page?.footer_order ?? 0,
    published: page?.published ?? false,
  };
}

export function PageEditor({ page }: { page: Page | null }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => init(page));
  const [saving, setSaving] = useState(false);
  const isNew = !page;

  const set = <K extends keyof FormState>(k: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((s) => ({ ...s, [k]: e.target.value }));

  function onTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const title = e.target.value;
    setForm((s) => ({
      ...s,
      title,
      slug: isNew ? slugify(title) : s.slug,
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const payload = {
      ...form,
      cover_image_url: form.cover_image_url || null,
      excerpt: form.excerpt || null,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
    };
    let error;
    if (isNew) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ({ error } = await (supabase.from("pages") as any).insert(payload));
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ({ error } = await (supabase.from("pages") as any).update({ ...payload, updated_at: new Date().toISOString() }).eq("id", page!.id));
    }
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(isNew ? "Page created!" : "Page saved!");
    await revalidatePublic();
    router.push("/admin/pages");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 pb-24">
      {/* Back + Status bar */}
      <div className="flex items-center gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={() => router.push("/admin/pages")}>
          <ArrowLeft className="size-4" /> Pages
        </Button>
        <div className="flex-1" />
        <div className="flex gap-2">
          <Toggle checked={form.show_in_header} onChange={(v) => setForm((s) => ({ ...s, show_in_header: v }))} label="Show in Header" />
          <Toggle checked={form.show_in_footer} onChange={(v) => setForm((s) => ({ ...s, show_in_footer: v }))} label="Show in Footer" />
          <button
            type="button"
            onClick={() => setForm((s) => ({ ...s, published: !s.published }))}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              form.published ? "border-green-500/50 bg-green-500/10 text-green-500" : "border-border text-muted hover:text-foreground"
            }`}
          >
            {form.published ? <Globe className="size-3.5" /> : <GlobeLock className="size-3.5" />}
            {form.published ? "Published" : "Draft"}
          </button>
        </div>
      </div>

      {/* Main content */}
      <Card>
        <CardHeader><CardTitle>Page Content</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Page title" htmlFor="title">
              <Input id="title" value={form.title} onChange={onTitleChange} required placeholder="e.g. About Us" />
            </FormField>
            <FormField label="URL slug" htmlFor="slug" hint={`Page will be at /${form.slug || "slug"}`}>
              <Input id="slug" value={form.slug} onChange={set("slug")} required placeholder="about-us" />
            </FormField>
          </div>

          <FormField label="Excerpt / short description" hint="Shown in blog listing and social share previews.">
            <Textarea rows={2} value={form.excerpt} onChange={set("excerpt")} placeholder="Brief summary of this page…" />
          </FormField>

          <FormField label="Cover image">
            <ImageUpload label="cover" value={form.cover_image_url} onChange={(v) => setForm((s) => ({ ...s, cover_image_url: v ?? "" }))} aspect="aspect-video" />
          </FormField>

          <FormField label="Content">
            <RichTextEditor
              value={form.content}
              onChange={(html) => setForm((s) => ({ ...s, content: html }))}
              placeholder="Start writing your page content here…"
              minHeight="min-h-[400px]"
            />
          </FormField>
        </CardContent>
      </Card>

      {/* Nav order */}
      {(form.show_in_header || form.show_in_footer) && (
        <Card>
          <CardHeader><CardTitle>Navigation order</CardTitle></CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            {form.show_in_header && (
              <FormField label="Header order" hint="Lower number = appears first">
                <Input type="number" value={form.header_order} onChange={(e) => setForm((s) => ({ ...s, header_order: +e.target.value }))} />
              </FormField>
            )}
            {form.show_in_footer && (
              <FormField label="Footer order" hint="Lower number = appears first">
                <Input type="number" value={form.footer_order} onChange={(e) => setForm((s) => ({ ...s, footer_order: +e.target.value }))} />
              </FormField>
            )}
          </CardContent>
        </Card>
      )}

      {/* SEO */}
      <Card>
        <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <FormField label="Meta title" hint="Defaults to the page title if empty.">
            <Input value={form.meta_title} onChange={set("meta_title")} placeholder={form.title} />
          </FormField>
          <FormField label="Meta description">
            <Textarea rows={3} value={form.meta_description} onChange={set("meta_description")} placeholder="160-character description for search engines…" />
          </FormField>
        </CardContent>
      </Card>

      {/* Sticky save */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/85 px-4 py-3 backdrop-blur-xl lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? <><Loader2 className="animate-spin" /> Saving…</> : <><Save /> {isNew ? "Create page" : "Save changes"}</>}
          </Button>
        </div>
      </div>
    </form>
  );
}
