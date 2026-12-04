/**
 * GET /api/ping
 *
 * Lightweight keepalive endpoint. Hit this every 5 minutes from an external
 * cron (UptimeRobot, BetterUptime, cron-job.org — all free) to prevent the
 * Supabase free-tier database from going cold and to warm Vercel's edge cache.
 *
 * Returns { ok: true, ms: <query_time> } so you can track latency over time.
 */
import { NextResponse } from "next/server";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";

export const runtime = "edge"; // runs in Vercel's edge network — fastest possible
export const dynamic = "force-dynamic";

export async function GET() {
  const t = Date.now();

  if (!isSupabaseConfigured) {
    return NextResponse.json({ ok: true, db: false, ms: 0 });
  }

  // Minimal DB ping — just check the settings row exists
  const { error } = await createPublicClient()
    .from("site_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  const ms = Date.now() - t;

  if (error) {
    return NextResponse.json({ ok: false, error: error.message, ms }, { status: 500 });
  }

  return NextResponse.json(
    { ok: true, db: true, ms },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Response-Time": `${ms}ms`,
      },
    },
  );
}
