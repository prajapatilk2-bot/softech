import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

/** Protected layout: middleware already redirects, this is the defence-in-depth check next to the data. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  // auth.getUser() + unread count run in parallel; settings uses the cached public client.
  const [{ data: { user } }, { count: unread }, { data: settings }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("site_settings").select("company_name").limit(1).maybeSingle(),
  ]);

  if (!user) redirect("/admin/login");

  return (
    <AdminShell email={user.email ?? ""} unread={unread ?? 0} companyName={settings?.company_name ?? "Admin"}>
      {children}
    </AdminShell>
  );
}
