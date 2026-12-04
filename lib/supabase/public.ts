import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

/**
 * Singleton cookie-less anon client for PUBLIC reads.
 * Reusing one client avoids creating N separate HTTP connections per ISR render.
 * Because it never touches cookies(), pages stay statically renderable with ISR.
 */
let _publicClient: ReturnType<typeof createSupabaseClient<Database>> | null = null;

export function createPublicClient() {
  if (!_publicClient) {
    _publicClient = createSupabaseClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          headers: { "x-connection-pooling": "true" },
        },
      },
    );
  }
  return _publicClient;
}
