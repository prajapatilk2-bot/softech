"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/actions/admin";
import { getIcon } from "@/lib/icons";
import type { Service } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDelete } from "./ConfirmDelete";
import { FormField } from "./FormField";
import { IconPicker } from "./IconPicker";

type Draft = { id?: string; title: string; description: string; icon: string; is_active: boolean };
const EMPTY: Draft = { title: "", description: "", icon: "Sparkles", is_active: true };

export function ServicesManager({ initial }: { initial: Service[] }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const supabase = createClient();

  async function reload() {
    const { data } = await supabase.from("services").select("*").order("sort_order").order("created_at");
    setItems(data ?? []);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    const payload = { title: draft.title.trim(), description: draft.description.trim(), icon: draft.icon, is_active: draft.is_active };
    const { error } = draft.id
      ? await supabase.from("services").update(payload).eq("id", draft.id)
      : await supabase.from("services").insert({ ...payload, sort_order: Math.max(0, ...items.map((i) => i.sort_order ?? 0)) + 1 });
    setSaving(false);
    if (error) return void toast.error(error.message);
    toast.success(draft.id ? "Service updated" : "Service added");
    setDraft(null);
    await Promise.all([reload(), revalidatePublic()]);
  }

  async function toggleActive(s: Service, val: boolean) {
    const prev = items;
    setItems(items.map((i) => (i.id === s.id ? { ...i, is_active: val } : i))); // optimistic
    const { error } = await supabase.from("services").update({ is_active: val }).eq("id", s.id);
    if (error) { setItems(prev); return void toast.error(error.message); }
    toast.success(val ? "Service is now visible" : "Service hidden");
    await revalidatePublic();
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    const renumbered = next.map((s, i) => ({ ...s, sort_order: i + 1 }));
    const prev = items;
    setItems(renumbered); // optimistic
    const changed = renumbered.filter((s, i) => s.sort_order !== prev.find((p) => p.id === s.id)?.sort_order || i === index || i === j);
    const results = await Promise.all(changed.map((s) => supabase.from("services").update({ sort_order: s.sort_order }).eq("id", s.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) { setItems(prev); return void toast.error(failed.error.message); }
    await revalidatePublic();
  }

  async function onDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await supabase.from("services").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (error) return void toast.error(error.message);
    toast.success("Service deleted");
    setToDelete(null);
    await Promise.all([reload(), revalidatePublic()]);
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setDraft(EMPTY)}><Plus /> Add service</Button>
      </div>

      <Card className="overflow-hidden">
        {items.length ? (
          <Table>
            <TableHeader>
              <TableRow><TableHead className="w-24">Order</TableHead><TableHead>Service</TableHead><TableHead className="hidden md:table-cell">Description</TableHead><TableHead>Active</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {items.map((s, i) => {
                const Icon = getIcon(s.icon);
                return (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="size-8" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${s.title} up`}><ArrowUp /></Button>
                        <Button variant="ghost" size="icon" className="size-8" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${s.title} down`}><ArrowDown /></Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"><Icon className="size-[18px]" /></span>
                        <div><p className="font-medium">{s.title}</p><Badge variant="muted" className="mt-0.5 md:hidden">{s.icon}</Badge></div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-sm truncate text-muted md:table-cell">{s.description}</TableCell>
                    <TableCell><Switch checked={!!s.is_active} onCheckedChange={(v) => toggleActive(s, v)} aria-label={`${s.title} active`} /></TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => setDraft({ id: s.id, title: s.title, description: s.description, icon: s.icon, is_active: !!s.is_active })} aria-label={`Edit ${s.title}`}><Pencil /></Button>
                        <Button variant="ghost" size="icon" className="size-8 hover:text-danger" onClick={() => setToDelete(s)} aria-label={`Delete ${s.title}`}><Trash2 /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="p-8 text-center text-sm text-muted">No services yet. Add your first one.</p>
        )}
      </Card>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent>
          <form onSubmit={onSave} className="flex min-h-0 flex-1 flex-col">
            <DialogHeader>
              <DialogTitle>{draft?.id ? "Edit service" : "Add service"}</DialogTitle>
              <DialogDescription>Shown as a card in the Services section.</DialogDescription>
            </DialogHeader>
            {draft && (
              <DialogBody className="space-y-5">
                <FormField label="Title" htmlFor="svc-title"><Input id="svc-title" required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></FormField>
                <FormField label="Description" htmlFor="svc-desc"><Textarea id="svc-desc" required rows={4} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></FormField>
                <FormField label="Icon"><IconPicker value={draft.icon} onChange={(icon) => setDraft({ ...draft, icon })} /></FormField>
                <div className="flex items-center justify-between rounded-xl border border-border p-3">
                  <label htmlFor="svc-active" className="text-sm font-medium">Active (visible on site)</label>
                  <Switch id="svc-active" checked={draft.is_active} onCheckedChange={(v) => setDraft({ ...draft, is_active: v })} />
                </div>
              </DialogBody>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving && <Loader2 className="animate-spin" />} {draft?.id ? "Save changes" : "Add service"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this service?"
        description={`“${toDelete?.title}” will be permanently removed from your website. This can't be undone.`}
        onConfirm={onDelete}
        busy={deleting}
      />
    </>
  );
}
