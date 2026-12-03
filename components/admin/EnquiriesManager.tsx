"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { Enquiry, EnquiryStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDelete } from "./ConfirmDelete";
import { EnquiryStatusBadge } from "./EnquiryStatusBadge";

export const PAGE_SIZE = 10;
const STATUSES: { value: EnquiryStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

export function EnquiriesManager({ initial, initialCount }: { initial: Enquiry[]; initialCount: number }) {
  const router = useRouter();
  const supabase = createClient();
  const [rows, setRows] = useState(initial);
  const [count, setCount] = useState(initialCount);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Enquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  async function load(p: number) {
    setLoading(true);
    const { data, count: c, error } = await supabase
      .from("enquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE - 1);
    setLoading(false);
    if (error) return void toast.error(error.message);
    setRows(data ?? []);
    setCount(c ?? 0);
    setPage(p);
    setOpen(null);
  }

  async function setStatus(e: Enquiry, status: EnquiryStatus) {
    const prev = rows;
    setRows(rows.map((r) => (r.id === e.id ? { ...r, status } : r))); // optimistic
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", e.id);
    if (error) { setRows(prev); return void toast.error(error.message); }
    toast.success(`Marked as ${status}`);
    router.refresh(); // refresh the unread badge in the sidebar
  }

  function toggle(e: Enquiry) {
    const next = open === e.id ? null : e.id;
    setOpen(next);
    if (next && (e.status ?? "new") === "new") setStatus(e, "read"); // opening = reading
  }

  async function onDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await supabase.from("enquiries").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (error) return void toast.error(error.message);
    toast.success("Enquiry deleted");
    setToDelete(null);
    router.refresh();
    await load(Math.min(page, Math.max(0, Math.ceil((count - 1) / PAGE_SIZE) - 1)));
  }

  return (
    <>
      <Card className="overflow-hidden">
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10" /><TableHead>Name</TableHead><TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead className="hidden xl:table-cell">Phone</TableHead><TableHead className="hidden lg:table-cell">Subject</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead><TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => {
                const isOpen = open === e.id;
                const isNew = (e.status ?? "new") === "new";
                return (
                  <Fragment key={e.id}>
                    <TableRow className="cursor-pointer" onClick={() => toggle(e)}>
                      <TableCell>
                        <button aria-expanded={isOpen} aria-label={isOpen ? "Collapse" : "Expand"} className="cursor-pointer text-muted">
                          <ChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                      </TableCell>
                      <TableCell className={isNew ? "font-semibold" : "font-medium"}>{e.name}</TableCell>
                      <TableCell className="hidden text-muted md:table-cell">{e.email}</TableCell>
                      <TableCell className="hidden text-muted xl:table-cell">{e.phone || "—"}</TableCell>
                      <TableCell className="hidden max-w-[12rem] truncate text-muted lg:table-cell">{e.subject || "—"}</TableCell>
                      <TableCell className="hidden whitespace-nowrap text-muted sm:table-cell">{formatDate(e.created_at)}</TableCell>
                      <TableCell><EnquiryStatusBadge status={e.status} /></TableCell>
                    </TableRow>
                    {isOpen && (
                      <TableRow className="bg-background/40 hover:bg-background/40">
                        <TableCell colSpan={7} className="p-0">
                          <div className="space-y-4 p-4 sm:p-6">
                            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                              <div><dt className="text-xs text-muted">Email</dt><dd className="break-all">{e.email}</dd></div>
                              <div><dt className="text-xs text-muted">Phone</dt><dd>{e.phone || "—"}</dd></div>
                              <div><dt className="text-xs text-muted">Subject</dt><dd>{e.subject || "—"}</dd></div>
                              <div><dt className="text-xs text-muted">Received</dt><dd>{formatDate(e.created_at)}</dd></div>
                            </dl>
                            <div>
                              <p className="mb-1 text-xs text-muted">Message</p>
                              <p className="whitespace-pre-wrap break-words rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed">{e.message}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3" onClick={(ev) => ev.stopPropagation()}>
                              <Select value={e.status ?? "new"} onValueChange={(v) => setStatus(e, v as EnquiryStatus)}>
                                <SelectTrigger className="w-36" aria-label="Change status"><SelectValue /></SelectTrigger>
                                <SelectContent>{STATUSES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                              </Select>
                              <Button asChild size="sm" variant="outline">
                                <a href={`mailto:${e.email}?subject=${encodeURIComponent("Re: " + (e.subject || "Your enquiry"))}`}><Mail /> Reply by email</a>
                              </Button>
                              <Button size="sm" variant="ghost" className="ml-auto hover:text-danger" onClick={() => setToDelete(e)}><Trash2 /> Delete</Button>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="p-8 text-center text-sm text-muted">No enquiries yet.</p>
        )}

        {count > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted">
            <span>Page {page + 1} of {pages} · {count} total</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 0 || loading} onClick={() => load(page - 1)}><ChevronLeft /> Prev</Button>
              <Button variant="outline" size="sm" disabled={page + 1 >= pages || loading} onClick={() => load(page + 1)}>Next <ChevronRight /></Button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmDelete
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this enquiry?"
        description={`The message from ${toDelete?.name ?? "this sender"} will be permanently deleted.`}
        onConfirm={onDelete}
        busy={deleting}
      />
    </>
  );
}
