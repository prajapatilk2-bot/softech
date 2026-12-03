"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, GripVertical } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/actions/admin";
import type { TeamMember } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FormState = {
  id?: string;
  name: string;
  role: string;
  bio: string;
  avatar_url: string;
  linkedin_url: string;
  twitter_url: string;
  sort_order: number;
};

const BLANK: FormState = {
  name: "", role: "", bio: "", avatar_url: "", linkedin_url: "", twitter_url: "", sort_order: 0,
};

export function TeamManager({ initial }: { initial: TeamMember[] }) {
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
      role: form.role.trim(),
      bio: form.bio.trim() || null,
      avatar_url: form.avatar_url.trim() || null,
      linkedin_url: form.linkedin_url.trim() || null,
      twitter_url: form.twitter_url.trim() || null,
      sort_order: Number(form.sort_order) || 0,
    };
    if (!payload.name || !payload.role) return;

    startTransition(async () => {
      if (form.id) {
        const { data } = await (supabase.from("team_members") as any)
          .update(payload)
          .eq("id", form.id)
          .select()
          .single();
        if (data) setItems((prev) => prev.map((m) => (m.id === form.id ? (data as TeamMember) : m)));
      } else {
        const { data } = await (supabase.from("team_members") as any)
          .insert({ ...payload, is_active: true })
          .select()
          .single();
        if (data) setItems((prev) => [...prev, data as TeamMember]);
      }
      await revalidatePublic();
      setForm(null);
    });
  }

  async function toggleActive(m: TeamMember) {
    const { data } = await (supabase.from("team_members") as any)
      .update({ is_active: !m.is_active })
      .eq("id", m.id)
      .select()
      .single();
    if (data) setItems((prev) => prev.map((x) => (x.id === m.id ? (data as TeamMember) : x)));
    await revalidatePublic();
  }

  async function remove(id: string) {
    setDeleting(id);
    await (supabase.from("team_members") as any).delete().eq("id", id);
    setItems((prev) => prev.filter((m) => m.id !== id));
    await revalidatePublic();
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      {!form && (
        <Button onClick={() => setForm({ ...BLANK })}>
          <Plus /> Add team member
        </Button>
      )}

      {form && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold">{form.id ? "Edit member" : "New team member"}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-name">Name *</Label>
              <Input id="m-name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-role">Role / Title *</Label>
              <Input id="m-role" value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="Lead Engineer" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-avatar">Avatar URL</Label>
              <Input id="m-avatar" value={form.avatar_url} onChange={(e) => set("avatar_url", e.target.value)} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-order">Sort order</Label>
              <Input id="m-order" type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-linkedin">LinkedIn URL</Label>
              <Input id="m-linkedin" value={form.linkedin_url} onChange={(e) => set("linkedin_url", e.target.value)} placeholder="https://linkedin.com/in/…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-twitter">Twitter / X URL</Label>
              <Input id="m-twitter" value={form.twitter_url} onChange={(e) => set("twitter_url", e.target.value)} placeholder="https://twitter.com/…" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-bio">Bio</Label>
            <Textarea id="m-bio" rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="Short bio…" />
          </div>
          <div className="flex gap-3">
            <Button onClick={save} disabled={isPending}>
              {isPending ? "Saving…" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.map((m) => (
          <div
            key={m.id}
            className={cn("glass flex items-center gap-4 rounded-xl p-4", !m.is_active && "opacity-50")}
          >
            <GripVertical className="size-4 shrink-0 text-muted/40" />
            {m.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.avatar_url} alt={m.name} className="size-10 rounded-full object-cover" />
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                {m.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{m.name}</p>
              <p className="text-xs text-muted truncate">{m.role}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button onClick={() => toggleActive(m)} title={m.is_active ? "Hide" : "Show"} className="rounded-lg p-2 text-muted hover:bg-border/40 hover:text-foreground">
                {m.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
              <button onClick={() => setForm({ id: m.id, name: m.name, role: m.role, bio: m.bio ?? "", avatar_url: m.avatar_url ?? "", linkedin_url: m.linkedin_url ?? "", twitter_url: m.twitter_url ?? "", sort_order: m.sort_order })} className="rounded-lg p-2 text-muted hover:bg-border/40 hover:text-foreground">
                <Pencil className="size-4" />
              </button>
              <button onClick={() => remove(m.id)} disabled={deleting === m.id} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger">
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
        {!items.length && !form && (
          <p className="text-sm text-muted">No team members yet. Add your first one above.</p>
        )}
      </div>
    </div>
  );
}
