import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { TrackingForm } from "@/components/admin/TrackingForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tracking" };

export default async function TrackingPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").order("created_at").limit(1).maybeSingle();
  return (
    <>
      <PageTitle title="Tracking" description="Analytics and advertising pixels." />
      <TrackingForm initial={data} />
    </>
  );
}
