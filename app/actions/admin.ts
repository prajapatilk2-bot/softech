"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** Called by the admin UI after a save so the public ISR page refreshes immediately. Requires a signed-in user. */
export async function revalidatePublic() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  revalidatePath("/", "layout");
  return { ok: true };
}
