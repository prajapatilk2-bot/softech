"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDelete } from "./ConfirmDelete";
import { uploadImage } from "./ImageUpload";

type Item = { name: string; url: string; size: number | null };
const BUCKET = "media";

export function MediaManager() {
  const supabase = createClient();
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [toDelete, setToDelete] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.storage.from(BUCKET).list("", { limit: 500, sortBy: { column: "created_at", order: "desc" } });
    if (error) { toast.error(error.message); return setItems([]); }
    setItems(
      (data ?? [])
        .filter((f) => f.id && !f.name.startsWith("."))
        .map((f) => ({
          name: f.name,
          url: supabase.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
          size: (f.metadata as { size?: number } | null)?.size ?? null,
        })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    let ok = 0;
    for (const f of files) {
      try { await uploadImage(f); ok++; } catch (err) { toast.error(`${f.name}: ${err instanceof Error ? err.message : "failed"}`); }
    }
    setUploading(false);
    if (ok) toast.success(`${ok} image${ok > 1 ? "s" : ""} uploaded`);
    await load();
  }

  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); toast.success("URL copied"); }
    catch { toast.error("Couldn't copy — select the URL manually."); }
  }

  async function onDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await supabase.storage.from(BUCKET).remove([toDelete.name]);
    setDeleting(false);
    if (error) return void toast.error(error.message);
    toast.success("Image deleted");
    setToDelete(null);
    await load();
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <input ref={input} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,.ico" className="sr-only" onChange={onFiles} aria-label="Upload images" />
        <Button onClick={() => input.current?.click()} disabled={uploading}>
          {uploading ? <><Loader2 className="animate-spin" /> Uploading…</> : <><Upload /> Upload image</>}
        </Button>
      </div>

      {items === null ? (
        <div className="flex justify-center py-20"><Loader2 className="size-6 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted">No images yet. Upload your first one.</Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((it) => (
            <Card key={it.name} className="group overflow-hidden">
              <div className="aspect-square bg-[repeating-conic-gradient(var(--border)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt={it.name} loading="lazy" className="size-full object-contain" />
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-medium" title={it.name}>{it.name}</p>
                {it.size != null && <p className="text-[11px] text-muted">{(it.size / 1024).toFixed(0)} KB</p>}
                <div className="flex gap-1.5">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => copy(it.url)}><Copy /> Copy URL</Button>
                  <Button variant="ghost" size="icon" className="size-9 hover:text-danger" onClick={() => setToDelete(it)} aria-label={`Delete ${it.name}`}><Trash2 /></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDelete
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this image?"
        description="If the image is used on your site (logo, hero, product…) it will stop displaying. This can't be undone."
        onConfirm={onDelete}
        busy={deleting}
      />
    </>
  );
}
