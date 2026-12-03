"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { SocialLink } from "@/types/database";
import { revalidatePublic } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "./FormField";
import { ConfirmDelete } from "./ConfirmDelete";

type LinkForm = { label: string; url: string };
const EMPTY: LinkForm = { label: "", url: "" };

const URL_HINTS = [
  { prefix: "WhatsApp", hint: "https://wa.me/919660049054  (opens WhatsApp directly)" },
  { prefix: "Email", hint: "mailto:you@example.com  (opens email client)" },
  { prefix: "Phone", hint: "tel:+919660049054  (opens dialler)" },
  { prefix: "Other", hint: "https://linkedin.com/company/…  (opens new tab)" },
];

function LinkFormUI({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: LinkForm;
  onSave: (d: LinkForm) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [v, setV] = useState<LinkForm>(initial);
  const set = (k: keyof LinkForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.label.trim() || !v.url.trim()) return;
        onSave(v);
      }}
      className="rounded-xl border border-primary/30 bg-surface/60 p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Button label"
          htmlFor="sl-label"
          hint="Shown as tooltip and aria-label (e.g. WhatsApp, LinkedIn, Email us)"
        >
          <Input id="sl-label" required value={v.label} onChange={set("label")} placeholder="e.g. WhatsApp" />
        </FormField>
        <FormField
          label="URL / link"
          htmlFor="sl-url"
          hint="wa.me → WhatsApp • mailto: → email • tel: → call • https:// → new tab"
        >
          <Input id="sl-url" required value={v.url} onChange={set("url")} placeholder="https://wa.me/91…  or  mailto:…" />
        </FormField>
      </div>

      {/* Quick-reference card */}
      <div className="mt-3 rounded-lg border border-border bg-background/50 p-3">
        <p className="mb-2 text-[11px] font-semibold text-muted uppercase tracking-wide">URL format guide</p>
        <ul className="space-y-1">
          {URL_HINTS.map((h) => (
            <li key={h.prefix} className="text-[11px] text-muted">
              <span className="font-medium text-foreground/70">{h.prefix}:</span> {h.hint}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex justify-end gap-3 border-t border-border pt-4 mt-4">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
          <X /> Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? <><Loader2 className="animate-spin" /> Saving…</> : "Save link"}
        </Button>
      </div>
    </form>
  );
}

export function SocialLinksManager({ initial }: { initial: SocialLink[] }) {
  const supabase = createClient();
  const [links, setLinks] = useState<SocialLink[]>(initial);
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<SocialLink | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function add(d: LinkForm) {
    setSaving(true);
    const { data: row, error } = await supabase
      .from("social_links")
      .insert({ label: d.label.trim(), url: d.url.trim(), sort_order: links.length, active: true })
      .select()
      .single();
    setSaving(false);
    if (error || !row) return void toast.error(error?.message ?? "Could not add link");
    setLinks((s) => [...s, row as SocialLink]);
    setAdding(false);
    toast.success("Link added");
    await revalidatePublic();
  }

  async function update(id: string, d: LinkForm) {
    setSaving(true);
    const { data: row, error } = await supabase
      .from("social_links")
      .update({ label: d.label.trim(), url: d.url.trim() })
      .eq("id", id)
      .select()
      .single();
    setSaving(false);
    if (error || !row) return void toast.error(error?.message ?? "Could not update link");
    setLinks((s) => s.map((l) => (l.id === id ? (row as SocialLink) : l)));
    setEditId(null);
    toast.success("Link updated");
    await revalidatePublic();
  }

  async function del() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await supabase.from("social_links").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (error) return void toast.error(error.message);
    setLinks((s) => s.filter((l) => l.id !== toDelete.id));
    setToDelete(null);
    toast.success("Link deleted");
    await revalidatePublic();
  }

  async function move(id: string, dir: -1 | 1) {
    const idx = links.findIndex((l) => l.id === id);
    const next = idx + dir;
    if (next < 0 || next >= links.length) return;
    const updated = [...links];
    [updated[idx], updated[next]] = [updated[next], updated[idx]];
    const patched = updated.map((l, i) => ({ ...l, sort_order: i }));
    setLinks(patched);
    await Promise.all(
      patched.map((l) => supabase.from("social_links").update({ sort_order: l.sort_order }).eq("id", l.id)),
    );
    await revalidatePublic();
  }

  function urlLabel(url: string) {
    const u = url.toLowerCase();
    if (u.startsWith("https://wa.me")) return "WhatsApp (opens directly)";
    if (u.startsWith("mailto:")) return "Email (opens mail app)";
    if (u.startsWith("tel:")) return "Phone (opens dialler)";
    return url.replace(/^https?:\/\//, "").slice(0, 42);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        These links appear as icon buttons in the footer. WhatsApp and email URLs open the app directly — no login required.
        Order them with the arrows.
      </p>

      {links.length === 0 && !adding && (
        <Card className="p-10 text-center text-sm text-muted">
          No links yet. Add your first social or contact link below.
        </Card>
      )}

      {links.map((link, i) => (
        <Card key={link.id} className="overflow-hidden">
          {editId === link.id ? (
            <div className="p-4">
              <LinkFormUI
                initial={{ label: link.label, url: link.url }}
                onSave={(d) => update(link.id, d)}
                onCancel={() => setEditId(null)}
                saving={saving}
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4">
              <div className="flex shrink-0 flex-col gap-1">
                <button onClick={() => move(link.id, -1)} disabled={i === 0} aria-label="Move up" className="rounded p-0.5 hover:bg-border/50 disabled:opacity-25">
                  <ChevronUp className="size-4" />
                </button>
                <button onClick={() => move(link.id, 1)} disabled={i === links.length - 1} aria-label="Move down" className="rounded p-0.5 hover:bg-border/50 disabled:opacity-25">
                  <ChevronDown className="size-4" />
                </button>
              </div>

              <div className="size-10 shrink-0 flex items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 text-xs font-bold text-primary uppercase">
                {link.label.slice(0, 2)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-medium">{link.label}</p>
                <p className="mt-0.5 truncate text-xs text-muted">{urlLabel(link.url)}</p>
              </div>

              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" className="size-9" onClick={() => setEditId(link.id)} aria-label="Edit">
                  <Pencil className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" className="size-9 hover:text-danger" onClick={() => setToDelete(link)} aria-label="Delete">
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      ))}

      {adding ? (
        <LinkFormUI initial={EMPTY} onSave={add} onCancel={() => setAdding(false)} saving={saving} />
      ) : (
        <Button variant="outline" className="w-full" onClick={() => setAdding(true)}>
          <Plus /> Add social / contact link
        </Button>
      )}

      {toDelete && (
        <div className="rounded-xl border border-danger/40 bg-danger/5 p-4">
          <p className="text-sm font-medium">Delete &ldquo;{toDelete.label}&rdquo;?</p>
          <p className="mt-1 text-xs text-muted">This will remove it from the footer immediately.</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="destructive" onClick={del} disabled={deleting}>
              {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setToDelete(null)} disabled={deleting}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}
