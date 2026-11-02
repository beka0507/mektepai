import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSupabaseSession(request: NextRequest, forwardedHeaders?: Headers) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isProtectedPath = request.nextUrl.pathname.startsWith("/app");

  if (!url || !key) {
    // In production, protected routes require Supabase to be configured
    if (isProtectedPath && process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ALLOW_DEMO !== "true") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("error", "auth_not_configured");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request: forwardedHeaders ? { headers: forwardedHeaders } : undefined });
  }

  let response = NextResponse.next({ request: forwardedHeaders ? { headers: forwardedHeaders } : undefined });
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request: forwardedHeaders ? { headers: forwardedHeaders } : undefined });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await client.auth.getUser();
  if (!data.user && isProtectedPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
