"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, GripVertical } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/actions/admin";
import type { Faq } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FormState = {
  id?: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
};

const BLANK: FormState = { question: "", answer: "", category: "General", sort_order: 0 };

export function FaqManager({ initial }: { initial: Faq[] }) {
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
      question: form.question.trim(),
      answer: form.answer.trim(),
      category: form.category.trim() || "General",
      sort_order: Number(form.sort_order) || 0,
    };
    if (!payload.question || !payload.answer) return;

    startTransition(async () => {
      if (form.id) {
        const { data } = await (supabase.from("faqs") as any)
          .update(payload)
          .eq("id", form.id)
          .select()
          .single();
        if (data) setItems((prev) => prev.map((f) => (f.id === form.id ? (data as Faq) : f)));
      } else {
        const { data } = await (supabase.from("faqs") as any)
          .insert({ ...payload, is_active: true })
          .select()
          .single();
        if (data) setItems((prev) => [...prev, data as Faq]);
      }
      await revalidatePublic();
      setForm(null);
    });
  }

  async function toggleActive(item: Faq) {
    const { data } = await (supabase.from("faqs") as any)
      .update({ is_active: !item.is_active })
      .eq("id", item.id)
      .select()
      .single();
    if (data) setItems((prev) => prev.map((x) => (x.id === item.id ? (data as Faq) : x)));
    await revalidatePublic();
  }

  async function remove(id: string) {
    setDeleting(id);
    await (supabase.from("faqs") as any).delete().eq("id", id);
    setItems((prev) => prev.filter((f) => f.id !== id));
    await revalidatePublic();
    setDeleting(null);
  }

  // Group by category for display
  const categories = Array.from(new Set(items.map((f) => f.category ?? "General")));

  return (
    <div className="space-y-6">
      {!form && (
        <Button onClick={() => setForm({ ...BLANK })}>
          <Plus /> Add FAQ
        </Button>
      )}

      {form && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold">{form.id ? "Edit FAQ" : "New FAQ"}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="f-question">Question *</Label>
              <Input id="f-question" value={form.question} onChange={(e) => set("question", e.target.value)} placeholder="What technologies do you work with?" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-category">Category</Label>
              <Input id="f-category" value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="General / Process / Pricing…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-order">Sort order</Label>
              <Input id="f-order" type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-answer">Answer *</Label>
            <Textarea id="f-answer" rows={4} value={form.answer} onChange={(e) => set("answer", e.target.value)} placeholder="The answer…" />
          </div>
          <div className="flex gap-3">
            <Button onClick={save} disabled={isPending}>
              {isPending ? "Saving…" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Grouped list */}
      <div className="space-y-6">
        {categories.map((cat) => (
          <div key={cat}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">{cat}</p>
            <div className="space-y-2">
              {items
                .filter((f) => (f.category ?? "General") === cat)
                .map((f) => (
                  <div
                    key={f.id}
                    className={cn("glass flex items-start gap-3 rounded-xl p-4", !f.is_active && "opacity-50")}
                  >
                    <GripVertical className="mt-0.5 size-4 shrink-0 text-muted/40" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{f.question}</p>
                      <p className="mt-1 text-xs text-muted line-clamp-2">{f.answer}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button onClick={() => toggleActive(f)} title={f.is_active ? "Hide" : "Show"} className="rounded-lg p-2 text-muted hover:bg-border/40 hover:text-foreground">
                        {f.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                      </button>
                      <button onClick={() => setForm({ id: f.id, question: f.question, answer: f.answer, category: f.category ?? "General", sort_order: f.sort_order })} className="rounded-lg p-2 text-muted hover:bg-border/40 hover:text-foreground">
                        <Pencil className="size-4" />
                      </button>
                      <button onClick={() => remove(f.id)} disabled={deleting === f.id} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
        {!items.length && !form && (
          <p className="text-sm text-muted">No FAQs yet. Add your first one above.</p>
        )}
      </div>
    </div>
  );
}
