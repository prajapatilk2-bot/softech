import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { SeoForm } from "@/components/admin/SeoForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "SEO" };

export default async function SeoPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").order("created_at").limit(1).maybeSingle();
  return (
    <>
      <PageTitle title="SEO" description="How your site appears in search results and when shared." />
      <SeoForm initial={data} />
    </>
  );
}
