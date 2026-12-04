import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").order("created_at").limit(1).maybeSingle();
  return (
    <>
      <PageTitle title="Settings" description="Company name, logo, favicon, about section and contact details. Hero slides → Hero Slides. Social icons → Social Links." />
      <SettingsForm initial={data} />
    </>
  );
}
