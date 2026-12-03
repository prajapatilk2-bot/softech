import Link from "next/link";
import { Plus, Pencil, Globe, GlobeLock, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { Button } from "@/components/ui/button";
import type { Page } from "@/types/database";

export const metadata = { title: "Pages" };

export default async function PagesPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: pagesData } = await (supabase.from("pages") as any)
    .select("*")
    .order("footer_order");

  return (
    <>
      <PageTitle
        title="Pages"
        description="Create unlimited custom pages. Toggle header/footer visibility per page."
      />

      <div className="mb-4 flex justify-end">
        <Button asChild>
          <Link href="/admin/pages/new"><Plus /> New page</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-surface/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted">Title</th>
              <th className="px-4 py-3 text-left font-medium text-muted">Slug</th>
              <th className="px-4 py-3 text-center font-medium text-muted">Header</th>
              <th className="px-4 py-3 text-center font-medium text-muted">Footer</th>
              <th className="px-4 py-3 text-center font-medium text-muted">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {((pagesData ?? []) as Page[]).map((p: Page) => (
              <tr key={p.id} className="hover:bg-surface/30 transition-colors">
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3 text-muted">/{p.slug}</td>
                <td className="px-4 py-3 text-center">
                  {p.show_in_header
                    ? <Eye className="mx-auto size-4 text-primary" />
                    : <EyeOff className="mx-auto size-4 text-muted/40" />}
                </td>
                <td className="px-4 py-3 text-center">
                  {p.show_in_footer
                    ? <Eye className="mx-auto size-4 text-primary" />
                    : <EyeOff className="mx-auto size-4 text-muted/40" />}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                    p.published ? "bg-green-500/15 text-green-500" : "bg-muted/30 text-muted"
                  }`}>
                    {p.published ? <><Globe className="size-3" /> Published</> : <><GlobeLock className="size-3" /> Draft</>}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button asChild size="sm" variant="ghost">
                    <Link href={`/admin/pages/${p.id}`}><Pencil className="size-3.5" /> Edit</Link>
                  </Button>
                </td>
              </tr>
            ))}
            {!pagesData?.length && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No pages yet. Click &quot;New page&quot; to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
