import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { EnquiriesManager, PAGE_SIZE } from "@/components/admin/EnquiriesManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("enquiries")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, PAGE_SIZE - 1);
  return (
    <>
      <PageTitle title="Enquiries" description="Messages submitted through the contact form." />
      <EnquiriesManager initial={data ?? []} initialCount={count ?? 0} />
    </>
  );
}
