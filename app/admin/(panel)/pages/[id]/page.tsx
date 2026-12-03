import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { PageEditor } from "@/components/admin/PageEditor";
import type { Page } from "@/types/database";

export const metadata = { title: "Edit Page" };

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from("pages") as any)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const page = data as Page | null;
  if (!page) notFound();

  return (
    <>
      <PageTitle title={`Edit: ${page.title}`} description={`/${page.slug}`} />
      <PageEditor page={page} />
    </>
  );
}
