"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, ArrowLeft, Globe, GlobeLock, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { BlogPost } from "@/types/database";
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

type FormState = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  cover_image_url: string;
  author: string;
  tags: string[];
  tagInput: string;
  meta_title: string;
  meta_description: string;
  published: boolean;
};

function init(post: BlogPost | null): FormState {
  return {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    content: post?.content ?? "",
    excerpt: post?.excerpt ?? "",
    cover_image_url: post?.cover_image_url ?? "",
    author: post?.author ?? "",
    tags: post?.tags ?? [],
    tagInput: "",
    meta_title: post?.meta_title ?? "",
    meta_description: post?.meta_description ?? "",
    published: post?.published ?? false,
  };
}

export function BlogPostEditor({ post }: { post: BlogPost | null }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => init(post));
  const [saving, setSaving] = useState(false);
  const isNew = !post;

  const set = <K extends keyof FormState>(k: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((s) => ({ ...s, [k]: e.target.value }));

  function onTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const title = e.target.value;
    setForm((s) => ({ ...s, title, slug: isNew ? slugify(title) : s.slug }));
  }

  function addTag(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" && e.key !== ",") return;
    e.preventDefault();
    const tag = form.tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag)) {
      setForm((s) => ({ ...s, tags: [...s.tags, tag], tagInput: "" }));
    } else {
      setForm((s) => ({ ...s, tagInput: "" }));
    }
  }

  function removeTag(tag: string) {
    setForm((s) => ({ ...s, tags: s.tags.filter((t) => t !== tag) }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const payload = {
      title: form.title,
      slug: form.slug,
      content: form.content || null,
      excerpt: form.excerpt || null,
      cover_image_url: form.cover_image_url || null,
      author: form.author || null,
      tags: form.tags,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      published: form.published,
      published_at: form.published ? new Date().toISOString() : null,
    };
    let error;
    if (isNew) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ({ error } = await (supabase.from("blog_posts") as any).insert(payload));
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ({ error } = await (supabase.from("blog_posts") as any).update({ ...payload, updated_at: new Date().toISOString() }).eq("id", post!.id));
    }
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(isNew ? "Post created!" : "Post saved!");
    await revalidatePublic();
    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 pb-24">
      {/* Back + Status bar */}
      <div className="flex items-center gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={() => router.push("/admin/blog")}>
          <ArrowLeft className="size-4" /> Blog
        </Button>
        <div className="flex-1" />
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

      {/* Main content */}
      <Card>
        <CardHeader><CardTitle>Post Content</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Post title" htmlFor="title">
              <Input id="title" value={form.title} onChange={onTitleChange} required placeholder="e.g. How we built our SaaS in 30 days" />
            </FormField>
            <FormField label="URL slug" htmlFor="slug" hint={`/blog/${form.slug || "post-slug"}`}>
              <Input id="slug" value={form.slug} onChange={set("slug")} required />
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Author" htmlFor="author">
              <Input id="author" value={form.author} onChange={set("author")} placeholder="Your name" />
            </FormField>
            <FormField label="Tags" hint="Press Enter or comma to add">
              <div className="flex flex-wrap gap-1.5 rounded-lg border border-border bg-background p-2">
                {form.tags.map((t) => (
                  <span key={t} className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    {t}
                    <button type="button" onClick={() => removeTag(t)}><X className="size-3" /></button>
                  </span>
                ))}
                <input
                  value={form.tagInput}
                  onChange={set("tagInput")}
                  onKeyDown={addTag}
                  placeholder={form.tags.length ? "" : "tech, startup, design…"}
                  className="min-w-[80px] flex-1 bg-transparent text-sm outline-none"
                />
              </div>
            </FormField>
          </div>

          <FormField label="Excerpt" hint="Shown in blog listing cards.">
            <Textarea rows={2} value={form.excerpt} onChange={set("excerpt")} placeholder="A short summary of the post…" />
          </FormField>

          <FormField label="Cover image">
            <ImageUpload label="cover" value={form.cover_image_url} onChange={(v) => setForm((s) => ({ ...s, cover_image_url: v ?? "" }))} aspect="aspect-video" />
          </FormField>

          <FormField label="Content">
            <RichTextEditor
              value={form.content}
              onChange={(html) => setForm((s) => ({ ...s, content: html }))}
              placeholder="Start writing your blog post here…"
              minHeight="min-h-[500px]"
            />
          </FormField>
        </CardContent>
      </Card>

      {/* SEO */}
      <Card>
        <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <FormField label="Meta title">
            <Input value={form.meta_title} onChange={set("meta_title")} placeholder={form.title} />
          </FormField>
          <FormField label="Meta description">
            <Textarea rows={3} value={form.meta_description} onChange={set("meta_description")} placeholder="160-character description…" />
          </FormField>
        </CardContent>
      </Card>

      {/* Sticky save */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/85 px-4 py-3 backdrop-blur-xl lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? <><Loader2 className="animate-spin" /> Saving…</> : <><Save /> {isNew ? "Create post" : "Save changes"}</>}
          </Button>
        </div>
      </div>
    </form>
  );
}
