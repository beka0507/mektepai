import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredAssignments, getStoredSubmissions } from "@/services/academic-store";
import type { Assignment } from "@/types/student";

export type StudentAssignmentsResult = { source: "supabase" | "demo"; assignments: Assignment[] };

type AssignmentRow = { id: string; title: string; description: string | null; due_at: string | null; subjects: { name?: string } | null };

function toAssignment(row: AssignmentRow, submissionStatus: string | undefined, grade: number | null): Assignment {
  const overdue = row.due_at ? new Date(row.due_at).getTime() < Date.now() : false;
  const status: Assignment["status"] = grade != null ? "GRADED" : submissionStatus ? "SUBMITTED" : overdue ? "OVERDUE" : "PENDING";
  return { id: row.id, subject: row.subjects?.name ?? "", title: row.title, description: row.description ?? "", dueAt: row.due_at, status, grade };
}

function getDemoStudentAssignments(): Assignment[] {
  const stored = getStoredAssignments().filter((a) => a.status === "published");
  const submissions = getStoredSubmissions();
  const subMap = new Map(submissions.filter((s) => s.studentId === "demo-student").map((s) => [s.assignmentId, s.status]));

  return stored.map((item) => {
    const subStatus = subMap.get(item.id);
    const overdue = item.dueAt ? new Date(item.dueAt).getTime() < Date.now() : false;
    const status: Assignment["status"] = item.grade != null ? "GRADED" : subStatus === "submitted" || subStatus === "reviewed" ? "SUBMITTED" : overdue ? "OVERDUE" : "PENDING";
    return {
      id: item.id,
      subject: item.subject,
      title: item.title,
      description: item.description || item.instructions || "",
      dueAt: item.dueAt,
      status,
      grade: item.grade,
    };
  });
}

export async function getStudentAssignments(): Promise<StudentAssignmentsResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", assignments: getDemoStudentAssignments() };

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", assignments: getDemoStudentAssignments() };

  const { data: membership } = await client.from("class_memberships").select("class_id").eq("student_id", auth.userId).maybeSingle();
  if (!membership) return { source: "supabase", assignments: [] };

  const [{ data: assignments }, { data: submissions }, { data: grades }] = await Promise.all([
    client.from("assignments").select("id, title, description, due_at, subjects(name)").eq("class_id", membership.class_id).order("due_at"),
    client.from("submissions").select("assignment_id, status").eq("student_id", auth.userId),
    client.from("grades").select("assignment_id, value").eq("student_id", auth.userId).not("assignment_id", "is", null),
  ]);

  const submissionByAssignment = new Map((submissions ?? []).map((row: { assignment_id: string; status: string }) => [row.assignment_id, row.status]));
  const gradeByAssignment = new Map((grades ?? []).map((row: { assignment_id: string | null; value: number }) => [row.assignment_id, row.value]));

  const list = ((assignments ?? []) as AssignmentRow[]).map((row) => toAssignment(row, submissionByAssignment.get(row.id), gradeByAssignment.get(row.id) ?? null));
  return { source: "supabase", assignments: list };
}

export async function getStudentAssignmentById(id: string): Promise<{ source: "supabase" | "demo"; assignment: Assignment | null }> {
  const { source, assignments } = await getStudentAssignments();
  return { source, assignment: assignments.find((assignment) => assignment.id === id) ?? null };
}
