import { getAuthState } from "@/lib/auth/server";
import { DEMO_TEACHER_OVERVIEW } from "@/lib/demo/teacher";
import { getStoredAssignments, getStoredSubmissions } from "@/services/academic-store";
import type { TeacherOverview } from "@/types/teacher";
import type { Assignment } from "@/types/student";

export async function getTeacherOverview(): Promise<{ source: "demo" | "supabase"; data: TeacherOverview }> {
  const auth = await getAuthState();
  const assignments = getStoredAssignments().map((a): Assignment => ({
    id: a.id,
    subject: a.subject,
    title: a.title,
    description: a.description || a.instructions || "",
    dueAt: a.dueAt,
    status: a.grade != null ? "GRADED" : a.status === "published" ? "PENDING" : "GRADED",
    grade: a.grade,
  }));
  const pendingSubmissions = getStoredSubmissions().filter((s) => s.status === "submitted").length;

  const base: TeacherOverview = {
    ...DEMO_TEACHER_OVERVIEW,
    assignments,
    pendingSubmissions: pendingSubmissions || DEMO_TEACHER_OVERVIEW.pendingSubmissions,
  };

  if (!auth.configured || !auth.userId || auth.profile?.role !== "TEACHER") {
    return { source: "demo", data: base };
  }

  return {
    source: "supabase",
    data: {
      ...base,
      profile: {
        ...base.profile,
        userId: auth.userId,
        firstName: auth.profile.firstName,
        lastName: auth.profile.lastName,
        email: auth.profile.email,
        phone: auth.profile.phone,
      },
    },
  };
}
