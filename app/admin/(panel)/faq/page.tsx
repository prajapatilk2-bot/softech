import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { FaqManager } from "@/components/admin/FaqManager";
import type { Faq } from "@/types/database";

export const dynamic = "force-dynamic";
export const metadata = { title: "FAQ" };

export default async function FaqPage() {
  const supabase = await createClient();
  const { data } = await (supabase.from("faqs") as any)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="FAQ"
        description="Frequently asked questions shown on the homepage, grouped by category."
      />
      <FaqManager initial={(data as Faq[]) ?? []} />
    </>
  );
}
