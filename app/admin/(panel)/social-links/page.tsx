import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import type { SocialLink } from "@/types/database";

export const dynamic = "force-dynamic";
export const metadata = { title: "Social Links" };

export default async function SocialLinksPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("social_links")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="Social Links"
        description="Manage the icon links shown in the footer. Add WhatsApp, email, LinkedIn, Instagram or any URL. WhatsApp and email open the app directly when clicked."
      />
      <SocialLinksManager initial={(data ?? []) as SocialLink[]} />
    </>
  );
}
