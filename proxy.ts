import { updateSupabaseSession } from "@/lib/supabase/middleware";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  return updateSupabaseSession(request);
}

export const config = { matcher: ["/app/:path*", "/api/auth/:path*"] };