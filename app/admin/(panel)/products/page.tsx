import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProductsManager } from "@/components/admin/ProductsManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

export default async function ProductsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").order("sort_order").order("created_at");
  return (
    <>
      <PageTitle title="Products" description="Software products you sell. Lower sort order appears first." />
      <ProductsManager initial={data ?? []} />
    </>
  );
}
