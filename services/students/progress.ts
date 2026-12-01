import { computeStreak, computeSubjectProgress } from "@/lib/students/compute-progress";
import { getStudentAssignments } from "@/services/students/assignments";
import { getStudentAttendance } from "@/services/students/attendance";
import { getStudentGrades } from "@/services/students/grades";
import type { SubjectProgress } from "@/types/student";

export type StudentProgressResult = { source: "supabase" | "demo"; subjects: SubjectProgress[]; streak: number };

export async function getStudentProgress(studentId?: string): Promise<StudentProgressResult> {
  const [gradesResult, assignmentsResult, attendanceResult] = await Promise.all([getStudentGrades(studentId), getStudentAssignments(studentId), getStudentAttendance(studentId)]);
  const subjects = computeSubjectProgress(gradesResult.grades, assignmentsResult.assignments, attendanceResult.records);
  const streak = computeStreak(attendanceResult.records);
  const source = gradesResult.source === "demo" ? "demo" : "supabase";
  return { source, subjects, streak };
}
