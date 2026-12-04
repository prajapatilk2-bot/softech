import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { HeroSlidesManager } from "@/components/admin/HeroSlidesManager";
import type { HeroSlide } from "@/types/database";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hero Slides" };

export default async function HeroSlidesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("hero_slides")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="Hero Slides"
        description="Add multiple slides for the homepage carousel. Each slide has its own image, heading and buttons. Leave empty to use the single hero from Settings."
      />
      <HeroSlidesManager initial={(data ?? []) as HeroSlide[]} />
    </>
  );
}
