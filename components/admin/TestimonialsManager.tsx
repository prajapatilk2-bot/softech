"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Star, GripVertical, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/actions/admin";
import type { Testimonial } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="rounded p-0.5 transition-transform hover:scale-110"
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          <Star
            className={cn(
              "size-5 transition-colors",
              n <= value ? "fill-yellow-400 text-yellow-400" : "text-muted/40"
            )}
          />
        </button>
      ))}
    </div>
  );
}

type FormState = {
  id?: string;
  name: string;
  role: string;
  company: string;
  avatar_url: string;
  content: string;
  rating: number;
  sort_order: number;
};

const BLANK: FormState = {
  name: "", role: "", company: "", avatar_url: "", content: "", rating: 5, sort_order: 0,
};

export function TestimonialsManager({ initial }: { initial: Testimonial[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState<FormState | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const supabase = createClient();

  const set = (k: keyof FormState, v: string | number) =>
    setForm((f) => f ? { ...f, [k]: v } : f);

  async function save() {
    if (!form) return;
    const payload = {
      name: form.name.trim(),
      role: form.role.trim() || null,
      company: form.company.trim() || null,
      avatar_url: form.avatar_url.trim() || null,
      content: form.content.trim(),
      rating: form.rating,
      sort_order: Number(form.sort_order) || 0,
    };
    if (!payload.name || !payload.content) return;

    startTransition(async () => {
      if (form.id) {
        const { data } = await (supabase.from("testimonials") as any)
          .update(payload)
          .eq("id", form.id)
          .select()
          .single();
        if (data) setItems((prev) => prev.map((t) => (t.id === form.id ? (data as Testimonial) : t)));
      } else {
        const { data } = await (supabase.from("testimonials") as any)
          .insert({ ...payload, is_active: true })
          .select()
          .single();
        if (data) setItems((prev) => [...prev, data as Testimonial]);
      }
      await revalidatePublic();
      setForm(null);
    });
  }

  async function toggleActive(t: Testimonial) {
    const { data } = await (supabase.from("testimonials") as any)
      .update({ is_active: !t.is_active })
      .eq("id", t.id)
      .select()
      .single();
    if (data) setItems((prev) => prev.map((x) => (x.id === t.id ? (data as Testimonial) : x)));
    await revalidatePublic();
  }

  async function remove(id: string) {
    setDeleting(id);
    await (supabase.from("testimonials") as any).delete().eq("id", id);
    setItems((prev) => prev.filter((t) => t.id !== id));
    await revalidatePublic();
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      {/* Add button */}
      {!form && (
        <Button onClick={() => setForm({ ...BLANK })}>
          <Plus /> Add testimonial
        </Button>
      )}

      {/* Form */}
      {form && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold">{form.id ? "Edit testimonial" : "New testimonial"}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="t-name">Name *</Label>
              <Input id="t-name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-role">Role</Label>
              <Input id="t-role" value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="CTO" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-company">Company</Label>
              <Input id="t-company" value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="Acme Corp" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-avatar">Avatar URL</Label>
              <Input id="t-avatar" value={form.avatar_url} onChange={(e) => set("avatar_url", e.target.value)} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label>Rating</Label>
              <StarPicker value={form.rating} onChange={(n) => set("rating", n)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-order">Sort order</Label>
              <Input id="t-order" type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-content">Review *</Label>
            <Textarea id="t-content" rows={4} value={form.content} onChange={(e) => set("content", e.target.value)} placeholder="What they said…" />
          </div>
          <div className="flex gap-3">
            <Button onClick={save} disabled={isPending}>
              {isPending ? "Saving…" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              "glass flex items-start gap-4 rounded-xl p-4",
              !t.is_active && "opacity-50"
            )}
          >
            <GripVertical className="mt-1 size-4 shrink-0 text-muted/40" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold">{t.name}</span>
                {t.role && <span className="text-xs text-muted">{t.role}</span>}
                {t.company && <span className="text-xs text-accent">{t.company}</span>}
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="size-3 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
              <p className="mt-1 text-sm text-muted line-clamp-2">{t.content}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => toggleActive(t)}
                title={t.is_active ? "Hide" : "Show"}
                className="rounded-lg p-2 text-muted hover:bg-border/40 hover:text-foreground"
              >
                {t.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
              <button
                onClick={() => setForm({ id: t.id, name: t.name, role: t.role ?? "", company: t.company ?? "", avatar_url: t.avatar_url ?? "", content: t.content, rating: t.rating, sort_order: t.sort_order })}
                className="rounded-lg p-2 text-muted hover:bg-border/40 hover:text-foreground"
              >
                <Pencil className="size-4" />
              </button>
              <button
                onClick={() => remove(t.id)}
                disabled={deleting === t.id}
                className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
        {!items.length && !form && (
          <p className="text-sm text-muted">No testimonials yet. Add your first one above.</p>
        )}
      </div>
    </div>
  );
}
