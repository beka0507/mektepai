import { getStudentSchedule as getCanonicalStudentSchedule, getParentSchedule } from "@/services/schedule";
import type { ScheduleLesson } from "@/types/student";

export type StudentScheduleResult = { source: "supabase" | "demo"; lessons: ScheduleLesson[] };

export async function getStudentSchedule(studentId?: string): Promise<StudentScheduleResult> {
  const canonical = studentId ? await getParentSchedule(studentId) : await getCanonicalStudentSchedule();
  const lessons: ScheduleLesson[] = canonical.entries.filter(entry=>entry.status!=="cancelled").map((entry) => ({ id: entry.id, dayOfWeek: entry.weekday, startsAt: entry.startsAt, endsAt: entry.endsAt, subject: entry.subject, teacher: entry.status === "substitute" ? entry.substituteTeacher ?? entry.teacher : entry.teacher, room: entry.room }));
  return { source: canonical.source, lessons };
}
