import type { Assignment, AttendanceRecord, SubjectGrade, SubjectProgress } from "@/types/student";

export function computeSubjectProgress(grades: SubjectGrade[], assignments: Assignment[], attendance: AttendanceRecord[]): SubjectProgress[] {
  const subjects = new Set([...grades.map((g) => g.subject), ...assignments.map((a) => a.subject), ...attendance.map((a) => a.subject)]);
  return [...subjects].map((subject) => {
    const subjectGrades = grades.filter((g) => g.subject === subject);
    const subjectAssignments = assignments.filter((a) => a.subject === subject);
    const subjectAttendance = attendance.filter((a) => a.subject === subject);
    const averageGrade = subjectGrades.length ? Math.round((subjectGrades.reduce((sum, g) => sum + g.value, 0) / subjectGrades.length) * 10) / 10 : 0;
    const completedAssignments = subjectAssignments.filter((a) => a.status === "SUBMITTED" || a.status === "GRADED").length;
    const attendanceRate = subjectAttendance.length ? Math.round((subjectAttendance.filter((a) => a.status !== "ABSENT").length / subjectAttendance.length) * 100) : 100;
    return { subject, averageGrade, completedAssignments, totalAssignments: subjectAssignments.length, attendanceRate };
  });
}

export function computeStreak(attendance: AttendanceRecord[]): number {
  const sorted = [...attendance].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  for (const record of sorted) {
    if (record.status === "ABSENT") break;
    streak += 1;
  }
  return streak;
}

export function percentToBaha(percent: number): 2 | 3 | 4 | 5 {
  if (percent >= 87) return 5;
  if (percent >= 67) return 4;
  if (percent >= 40) return 3;
  return 2;
}
