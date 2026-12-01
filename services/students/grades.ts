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

export async function getStudentGrades(studentId?: string): Promise<StudentGradesResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", grades: getDemoStudentGrades() };

  if (!auth.profile || (studentId && auth.profile.role !== "PARENT" && studentId !== auth.userId)) return {source:"supabase",grades:[]};
  const client = await createSupabaseServerClient();
  if (!client) return {source:"supabase",grades:[]};
  const target = studentId || auth.userId;
  if(auth.profile.role==="PARENT") {
    if(!studentId) return {source:"supabase",grades:[]};
    const {data:link}=await client.from("parent_links").select("student_id").eq("parent_id",auth.userId).eq("student_id",target).eq("status","APPROVED").not("approved_at","is",null).maybeSingle();
    if(!link) return {source:"supabase",grades:[]};
  }

  const { data } = await client
    .from("grades")
    .select("id, value, feedback, grade_type, created_at, subjects(name), assignments(subjects(name))")
    .eq("student_id", target)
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
