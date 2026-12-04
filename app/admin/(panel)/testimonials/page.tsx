import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/PageTitle";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import type { Testimonial } from "@/types/database";

export const dynamic = "force-dynamic";
export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const supabase = await createClient();
  const { data } = await (supabase.from("testimonials") as any)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="Testimonials"
        description="Client reviews shown on the homepage. Toggle visibility or reorder with sort order."
      />
      <TestimonialsManager initial={(data as Testimonial[]) ?? []} />
    </>
  );
}
