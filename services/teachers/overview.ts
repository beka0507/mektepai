import { getAuthState } from "@/lib/auth/server";
import { DEMO_TEACHER_OVERVIEW } from "@/lib/demo/teacher";
import type { TeacherOverview } from "@/types/teacher";

export async function getTeacherOverview(): Promise<{ source: "demo" | "supabase"; data: TeacherOverview }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId || auth.profile?.role !== "TEACHER") return { source: "demo", data: DEMO_TEACHER_OVERVIEW };
  return { source: "supabase", data: { ...DEMO_TEACHER_OVERVIEW, profile: { ...DEMO_TEACHER_OVERVIEW.profile, userId: auth.userId, firstName: auth.profile.firstName, lastName: auth.profile.lastName, email: auth.profile.email, phone: auth.profile.phone } } };
}
