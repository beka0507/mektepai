import { getStudentSchedule as getCanonicalStudentSchedule } from "@/services/schedule";
import type { ScheduleLesson } from "@/types/student";

export type StudentScheduleResult = { source: "supabase" | "demo"; lessons: ScheduleLesson[] };

export async function getStudentSchedule(): Promise<StudentScheduleResult> {
  const canonical = await getCanonicalStudentSchedule();
  const lessons: ScheduleLesson[] = canonical.entries.map((entry) => ({ id: entry.id, dayOfWeek: entry.weekday, startsAt: entry.startsAt, endsAt: entry.endsAt, subject: entry.subject, teacher: entry.status === "substitute" ? entry.substituteTeacher ?? entry.teacher : entry.teacher, room: entry.room }));
  return { source: canonical.source, lessons };
}
