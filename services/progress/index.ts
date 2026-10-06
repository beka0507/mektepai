import { getStudentAssignments } from "@/services/students/assignments";
import { getStudentAttendance } from "@/services/students/attendance";
import { getStudentGrades } from "@/services/students/grades";
import { getStoredAssignments, getStoredAttendance } from "@/services/academic-store";
import { computeStreak, computeSubjectProgress } from "@/lib/students/compute-progress";

export async function getStudentProgress() {
  const [assignRes, attRes, gradeRes] = await Promise.all([
    getStudentAssignments(),
    getStudentAttendance(),
    getStudentGrades(),
  ]);

  const source = (assignRes.source === "supabase" || attRes.source === "supabase" || gradeRes.source === "supabase")
    ? ("supabase" as const)
    : ("demo" as const);

  const subjects = computeSubjectProgress(gradeRes.grades, assignRes.assignments, attRes.records);
  return {
    source,
    subjects,
    streak: computeStreak(attRes.records),
  };
}

export const calculateSubjectProgress = computeSubjectProgress;

export function calculateAssignmentCompletion() {
  const assignments = getStoredAssignments();
  const total = assignments.length;
  const completed = assignments.filter((a) => a.grade != null || a.status === "closed" || a.status === "archived").length;
  return {
    total,
    completed,
    percentage: total ? Math.round((completed / total) * 100) : 100,
  };
}

export async function calculateAttendanceSummary() {
  const records = getStoredAttendance();
  const total = records.length;
  const present = records.filter((a) => a.status !== "ABSENT").length;
  return {
    total,
    present,
    percentage: total ? Math.round((present / total) * 100) : 100,
  };
}
