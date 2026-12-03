import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

// Only /admin/* — the public site stays fully static/ISR.
export const config = { matcher: ["/admin", "/admin/:path*"] };
