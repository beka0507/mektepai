import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { defaultRouteForRole } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";

export async function getLandingPath(): Promise<string> {
  const client = await createSupabaseServerClient();
  if (!client) return "/login";
  const { data: { user } } = await client.auth.getUser();
  if (!user) return "/login";
  const { data: p } = await client.from("profiles")
    .select("role,is_active,is_teacher_approved,onboarding_required")
    .eq("user_id", user.id).maybeSingle();
  if (!p || p.onboarding_required || !p.is_active || (p.role === "TEACHER" && !p.is_teacher_approved)) return "/onboarding";
  if (p.role === "STUDENT") {
    const { count, error } = await client.from("class_memberships").select("class_id", { count: "exact", head: true }).eq("student_id", user.id);
    if (error || !count) return "/onboarding";
  }
  return defaultRouteForRole(p.role as UserRole);
}
