import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_GRADES } from "@/lib/demo/student";
import type { GradeType, SubjectGrade } from "@/types/student";

export type StudentGradesResult = { source: "supabase" | "demo"; grades: SubjectGrade[] };

export async function getStudentGrades(): Promise<StudentGradesResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", grades: DEMO_GRADES };

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", grades: DEMO_GRADES };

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
