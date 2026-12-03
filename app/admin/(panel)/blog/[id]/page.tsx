import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { BlogPostEditor } from "@/components/admin/BlogPostEditor";
import type { BlogPost } from "@/types/database";

export const metadata = { title: "Edit Post" };

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from("blog_posts") as any)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const post = data as BlogPost | null;
  if (!post) notFound();

  return (
    <>
      <PageTitle title={`Edit: ${post.title}`} description={`/blog/${post.slug}`} />
      <BlogPostEditor post={post} />
    </>
  );
}
