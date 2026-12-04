import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { ServicesManager } from "@/components/admin/ServicesManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Services" };

export default async function ServicesPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("services").select("*").order("sort_order").order("created_at");
  return (
    <>
      <PageTitle title="Services" description="What you offer. Use the arrows to change the order shown on the site." />
      <ServicesManager initial={data ?? []} />
    </>
  );
}
