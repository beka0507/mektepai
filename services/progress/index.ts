import { DEMO_ACADEMIC_ASSIGNMENTS, DEMO_ACADEMIC_ATTENDANCE, DEMO_ACADEMIC_GRADES } from "@/lib/demo/academic";
import { computeStreak, computeSubjectProgress } from "@/lib/students/compute-progress";
import type { Assignment, AttendanceRecord } from "@/types/student";
import type { AcademicAssignment, AcademicAttendance } from "@/types/academic";
const legacyAssignments: Assignment[] = DEMO_ACADEMIC_ASSIGNMENTS.map((assignment: AcademicAssignment) => ({ ...assignment, status: assignment.status === "published" ? "PENDING" : "GRADED", grade: assignment.grade }));
const legacyAttendance: AttendanceRecord[] = DEMO_ACADEMIC_ATTENDANCE.map((record: AcademicAttendance) => ({ ...record, status: record.status === "LATE" ? "PRESENT" : record.status }));
export async function getStudentProgress(){const subjects=computeSubjectProgress(DEMO_ACADEMIC_GRADES,legacyAssignments,legacyAttendance);return {source:"demo" as const,subjects,streak:computeStreak(legacyAttendance)};}
export const calculateSubjectProgress=computeSubjectProgress;
export function calculateAssignmentCompletion(){const total=DEMO_ACADEMIC_ASSIGNMENTS.length;const completed=legacyAssignments.filter(a=>a.status==="GRADED"||a.status==="SUBMITTED").length;return {total,completed,percentage:total?Math.round(completed/total*100):100};}
export async function calculateAttendanceSummary(){const total=DEMO_ACADEMIC_ATTENDANCE.length;const present=DEMO_ACADEMIC_ATTENDANCE.filter(a=>a.status!=="ABSENT").length;return {total,present,percentage:total?Math.round(present/total*100):100};}
