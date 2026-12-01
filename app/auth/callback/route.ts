import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const roleRoutes: Record<string, string> = {
  STUDENT: "/app/student",
  TEACHER: "/app/teacher",
  PARENT: "/app/parent",
  DIRECTOR: "/app/director",
  DEPUTY: "/app/deputy",
};

export async function GET(request: NextRequest) {
  const failure = () => NextResponse.redirect(new URL("/login?error=oauth_failed", request.url));
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return failure();
  const client = await createSupabaseServerClient();
  if (!client) return failure();

  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.user) return failure();

  const { data: profile } = await client
    .from("profiles")
    .select("role, is_active, is_teacher_approved")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!profile?.is_active || (profile.role === "TEACHER" && !profile.is_teacher_approved)) {
    await client.auth.signOut();
    return failure();
  }

  const route = roleRoutes[profile.role];
  if (!route) {
    await client.auth.signOut();
    return failure();
  }
  return NextResponse.redirect(new URL(route, request.url));
}
