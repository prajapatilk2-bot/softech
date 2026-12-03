import Link from "next/link";
import { Plus, Pencil, Globe, GlobeLock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { Button } from "@/components/ui/button";
import type { BlogPost } from "@/types/database";

export const metadata = { title: "Blog" };

export default async function BlogAdminPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: postsData } = await (supabase.from("blog_posts") as any)
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageTitle title="Blog" description="Write and publish blog posts. Appear at /blog on your website." />

      <div className="mb-4 flex justify-end">
        <Button asChild>
          <Link href="/admin/blog/new"><Plus /> New post</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-surface/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted">Title</th>
              <th className="px-4 py-3 text-left font-medium text-muted">Author</th>
              <th className="px-4 py-3 text-left font-medium text-muted">Tags</th>
              <th className="px-4 py-3 text-center font-medium text-muted">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {((postsData ?? []) as BlogPost[]).map((p: BlogPost) => (
              <tr key={p.id} className="hover:bg-surface/30 transition-colors">
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3 text-muted">{p.author ?? "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.tags?.map((t) => (
                      <span key={t} className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs text-primary">{t}</span>
                    ))}
                  </div>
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
                    <Link href={`/admin/blog/${p.id}`}><Pencil className="size-3.5" /> Edit</Link>
                  </Button>
                </td>
              </tr>
            ))}
            {!postsData?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  No posts yet. Click &quot;New post&quot; to write your first blog post.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
