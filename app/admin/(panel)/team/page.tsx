import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { TeamManager } from "@/components/admin/TeamManager";
import type { TeamMember } from "@/types/database";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team" };

export default async function TeamPage() {
  const supabase = await createClient();
  const { data } = await (supabase.from("team_members") as any)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="Team"
        description="Team members shown on the homepage. Toggle visibility or reorder with sort order."
      />
      <TeamManager initial={(data as TeamMember[]) ?? []} />
    </>
  );
}
