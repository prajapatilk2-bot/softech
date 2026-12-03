"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/actions/admin";
import { safeUrl } from "@/lib/utils";
import type { Product } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChipInput } from "./ChipInput";
import { ConfirmDelete } from "./ConfirmDelete";
import { FormField } from "./FormField";
import { ImageUpload } from "./ImageUpload";

type Draft = {
  id?: string; name: string; description: string; image_url: string | null; badge: string; price: string;
  demo_url: string; buy_url: string; tech_stack: string[]; sort_order: number; is_active: boolean;
};

const blank = (order: number): Draft => ({
  name: "", description: "", image_url: null, badge: "", price: "", demo_url: "", buy_url: "", tech_stack: [], sort_order: order, is_active: true,
});

export function ProductsManager({ initial }: { initial: Product[] }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const supabase = createClient();

  async function reload() {
    const { data } = await supabase.from("products").select("*").order("sort_order").order("created_at");
    setItems(data ?? []);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    for (const [label, val] of [["Demo URL", draft.demo_url], ["Buy URL", draft.buy_url]] as const) {
      if (val.trim() && !safeUrl(val)) return void toast.error(`${label} must start with https://, http:// or #`);
    }
    setSaving(true);
    const payload = {
      name: draft.name.trim(),
      description: draft.description.trim(),
      image_url: draft.image_url,
      badge: draft.badge.trim() || null,
      price: draft.price.trim() || null,
      demo_url: draft.demo_url.trim() || null,
      buy_url: draft.buy_url.trim() || null,
      tech_stack: draft.tech_stack,
      sort_order: Number.isFinite(draft.sort_order) ? draft.sort_order : 0,
      is_active: draft.is_active,
    };
    const { error } = draft.id
      ? await supabase.from("products").update(payload).eq("id", draft.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) return void toast.error(error.message);
    toast.success(draft.id ? "Product updated" : "Product added");
    setDraft(null);
    await Promise.all([reload(), revalidatePublic()]);
  }

  async function toggleActive(p: Product, val: boolean) {
    const prev = items;
    setItems(items.map((i) => (i.id === p.id ? { ...i, is_active: val } : i)));
    const { error } = await supabase.from("products").update({ is_active: val }).eq("id", p.id);
    if (error) { setItems(prev); return void toast.error(error.message); }
    toast.success(val ? "Product is now visible" : "Product hidden");
    await revalidatePublic();
  }

  async function onDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await supabase.from("products").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (error) return void toast.error(error.message);
    toast.success("Product deleted");
    setToDelete(null);
    await Promise.all([reload(), revalidatePublic()]);
  }

  const edit = (p: Product): Draft => ({
    id: p.id, name: p.name, description: p.description, image_url: p.image_url, badge: p.badge ?? "", price: p.price ?? "",
    demo_url: p.demo_url ?? "", buy_url: p.buy_url ?? "", tech_stack: p.tech_stack ?? [], sort_order: p.sort_order ?? 0, is_active: !!p.is_active,
  });

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setDraft(blank(Math.max(0, ...items.map((i) => i.sort_order ?? 0)) + 1))}><Plus /> Add product</Button>
      </div>

      <Card className="overflow-hidden">
        {items.length ? (
          <Table>
            <TableHeader>
              <TableRow><TableHead>Product</TableHead><TableHead className="hidden sm:table-cell">Price</TableHead><TableHead className="hidden lg:table-cell">Tech stack</TableHead><TableHead className="hidden sm:table-cell">Order</TableHead><TableHead>Active</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary/40 to-accent/30">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.image_url && <img src={p.image_url} alt="" className="size-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-medium">{p.name}{p.badge && <Badge variant="accent">{p.badge}</Badge>}</p>
                        <p className="max-w-[16rem] truncate text-xs text-muted">{p.description}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted sm:table-cell">{p.price || "—"}</TableCell>
                  <TableCell className="hidden lg:table-cell"><div className="flex max-w-xs flex-wrap gap-1">{p.tech_stack?.map((t) => <Badge key={t} variant="muted">{t}</Badge>)}</div></TableCell>
                  <TableCell className="hidden text-muted sm:table-cell">{p.sort_order}</TableCell>
                  <TableCell><Switch checked={!!p.is_active} onCheckedChange={(v) => toggleActive(p, v)} aria-label={`${p.name} active`} /></TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-8" onClick={() => setDraft(edit(p))} aria-label={`Edit ${p.name}`}><Pencil /></Button>
                      <Button variant="ghost" size="icon" className="size-8 hover:text-danger" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`}><Trash2 /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="p-8 text-center text-sm text-muted">No products yet. Add your first one.</p>
        )}
      </Card>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-w-2xl">
          <form onSubmit={onSave} className="flex min-h-0 flex-1 flex-col">
            <DialogHeader>
              <DialogTitle>{draft?.id ? "Edit product" : "Add product"}</DialogTitle>
              <DialogDescription>Shown as a card in the Products section.</DialogDescription>
            </DialogHeader>
            {draft && (
              <DialogBody className="grid gap-5 sm:grid-cols-2">
                <FormField label="Name" htmlFor="p-name"><Input id="p-name" required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></FormField>
                <FormField label="Price" htmlFor="p-price" hint='Display text, e.g. "$49/mo" or "Contact Us"'><Input id="p-price" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></FormField>
                <FormField label="Description" htmlFor="p-desc" className="sm:col-span-2"><Textarea id="p-desc" required rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></FormField>
                <FormField label="Image" className="sm:col-span-2"><ImageUpload label="product image" value={draft.image_url} onChange={(url) => setDraft({ ...draft, image_url: url })} aspect="aspect-[16/7]" /></FormField>
                <FormField label="Badge" htmlFor="p-badge" hint='e.g. "New", "Popular", "Beta"'><Input id="p-badge" maxLength={24} value={draft.badge} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} /></FormField>
                <FormField label="Sort order" htmlFor="p-order" hint="Lower numbers appear first."><Input id="p-order" type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: parseInt(e.target.value, 10) || 0 })} /></FormField>
                <FormField label="Demo URL" htmlFor="p-demo"><Input id="p-demo" placeholder="https://" value={draft.demo_url} onChange={(e) => setDraft({ ...draft, demo_url: e.target.value })} /></FormField>
                <FormField label="Buy / Get Started URL" htmlFor="p-buy" hint="Falls back to the contact form when empty."><Input id="p-buy" placeholder="https://" value={draft.buy_url} onChange={(e) => setDraft({ ...draft, buy_url: e.target.value })} /></FormField>
                <FormField label="Tech stack" hint="Type a tag and press Enter or comma." className="sm:col-span-2"><ChipInput value={draft.tech_stack} onChange={(tech_stack) => setDraft({ ...draft, tech_stack })} placeholder="Next.js, PostgreSQL…" /></FormField>
                <div className="flex items-center justify-between rounded-xl border border-border p-3 sm:col-span-2">
                  <label htmlFor="p-active" className="text-sm font-medium">Active (visible on site)</label>
                  <Switch id="p-active" checked={draft.is_active} onCheckedChange={(v) => setDraft({ ...draft, is_active: v })} />
                </div>
              </DialogBody>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving && <Loader2 className="animate-spin" />} {draft?.id ? "Save changes" : "Add product"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this product?"
        description={`“${toDelete?.name}” will be permanently removed from your website. This can't be undone.`}
        onConfirm={onDelete}
        busy={deleting}
      />
    </>
  );
}
