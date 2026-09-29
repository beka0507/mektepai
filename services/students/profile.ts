import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_STUDENT_PROFILE } from "@/lib/demo/student";
import type { StudentProfile } from "@/types/student";

export type StudentProfileResult = { source: "supabase" | "demo"; profile: StudentProfile };

export async function getStudentProfile(): Promise<StudentProfileResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId || !auth.profile) {
    return { source: "demo", profile: DEMO_STUDENT_PROFILE };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", profile: DEMO_STUDENT_PROFILE };

  const [{ data: school }, { data: membership }] = await Promise.all([
    client.from("schools").select("name").eq("id", auth.profile.schoolId).maybeSingle(),
    client.from("class_memberships").select("classes(name)").eq("student_id", auth.userId).maybeSingle(),
  ]);

  const className = (membership as { classes?: { name?: string } } | null)?.classes?.name ?? null;

  return {
    source: "supabase",
    profile: {
      userId: auth.userId,
      firstName: auth.profile.firstName,
      lastName: auth.profile.lastName,
      email: auth.profile.email,
      phone: auth.profile.phone,
      birthDate: auth.profile.birthDate,
      schoolName: school?.name ?? "",
      className,
    },
  };
}
