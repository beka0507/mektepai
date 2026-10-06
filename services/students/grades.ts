import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredGrades } from "@/services/academic-store";
import type { GradeType, SubjectGrade } from "@/types/student";

export type StudentGradesResult = { source: "supabase" | "demo"; grades: SubjectGrade[] };

function getDemoStudentGrades(): SubjectGrade[] {
  const stored = getStoredGrades();
  return stored.map((g) => ({
    id: g.id,
    subject: g.subject,
    type: (g.gradeType === "БЖБ" ? "BJB" : g.gradeType === "ТЖБ" ? "TJB" : g.type === "BJB" ? "BJB" : g.type === "TJB" ? "TJB" : "REGULAR") as GradeType,
    value: g.value,
    feedback: g.feedback ?? null,
    createdAt: g.createdAt || new Date().toISOString(),
    assignmentId: g.assignmentId,
  }));
}

export async function getStudentGrades(): Promise<StudentGradesResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", grades: getDemoStudentGrades() };

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", grades: getDemoStudentGrades() };

  const { data } = await client
    .from("grades")
    .select("id, value, feedback, grade_type, created_at, subjects(name), assignments(subjects(name))")
    .eq("student_id", auth.userId)
    .order("created_at", { ascending: false });

  type GradeRow = { id: string; value: number; feedback: string | null; grade_type: GradeType; created_at: string; subjects: { name?: string } | null; assignments: { subjects?: { name?: string } } | null };

  const grades: SubjectGrade[] = ((data ?? []) as GradeRow[]).map((row) => ({
    id: row.id,
    subject: row.subjects?.name ?? row.assignments?.subjects?.name ?? "",
    type: row.grade_type,
    value: row.value,
    feedback: row.feedback,
    createdAt: row.created_at,
  }));

  return { source: "supabase", grades };
}
