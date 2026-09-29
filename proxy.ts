import { updateSupabaseSession } from "@/lib/supabase/middleware";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  return updateSupabaseSession(request, requestHeaders);
}

export const config = { matcher: ["/app/:path*", "/api/auth/:path*"] };