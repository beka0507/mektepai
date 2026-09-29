import type { ScheduleConflict, ScheduleEntry } from "@/types/schedule";

export const DEMO_SCHEDULE_ENTRIES: ScheduleEntry[] = [
  { id: "sc-1", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-8a", className: "8А", subjectId: "sub-math", subject: "Математика", teacherId: "teacher-math", teacher: "Ә. Нұрланова", roomId: "room-204", room: "204", weekday: 1, startsAt: "08:00", endsAt: "08:45", lessonNumber: 1, dateOverride: null, status: "scheduled", substituteTeacher: null },
  { id: "sc-2", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-8a", className: "8А", subjectId: "sub-physics", subject: "Физика", teacherId: "teacher-physics", teacher: "Б. Сейітов", roomId: "room-108", room: "108", weekday: 1, startsAt: "09:00", endsAt: "09:45", lessonNumber: 2, dateOverride: null, status: "scheduled", substituteTeacher: null },
  { id: "sc-3", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-8a", className: "8А", subjectId: "sub-info", subject: "Информатика", teacherId: "demo-teacher", teacher: "Д. Қасымова", roomId: "room-305", room: "305", weekday: 1, startsAt: "10:00", endsAt: "10:45", lessonNumber: 3, dateOverride: null, status: "scheduled", substituteTeacher: null },
  { id: "sc-4", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-9a", className: "9А", subjectId: "sub-info", subject: "Информатика", teacherId: "demo-teacher", teacher: "Д. Қасымова", roomId: "room-305", room: "305", weekday: 1, startsAt: "12:00", endsAt: "12:45", lessonNumber: 5, dateOverride: null, status: "substitute", substituteTeacher: "С. Жаксыбекова" },
  { id: "sc-5", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-8a", className: "8А", subjectId: "sub-kaz", subject: "Қазақ тілі", teacherId: "teacher-kaz", teacher: "А. Омарова", roomId: "room-212", room: "212", weekday: 1, startsAt: "11:00", endsAt: "11:45", lessonNumber: 4, dateOverride: "2026-09-30", status: "cancelled", substituteTeacher: null },
  { id: "sc-6", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-8a", className: "8А", subjectId: "sub-info", subject: "Информатика", teacherId: "demo-teacher", teacher: "Д. Қасымова", roomId: "room-305", room: "305", weekday: 2, startsAt: "09:00", endsAt: "09:45", lessonNumber: 2, dateOverride: null, status: "moved", substituteTeacher: null },
  { id: "sc-7", schoolId: "demo-school", academicYearId: "ay-1", termId: "term-1", classId: "class-8a", className: "8А", subjectId: "sub-physics", subject: "Физика", teacherId: "teacher-physics", teacher: "Б. Сейітов", roomId: "room-108", room: "108", weekday: 3, startsAt: "08:00", endsAt: "08:45", lessonNumber: 1, dateOverride: null, status: "scheduled", substituteTeacher: null },
];

export function detectDemoConflicts(entries: ScheduleEntry[]): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  for (let index = 0; index < entries.length; index += 1) for (let next = index + 1; next < entries.length; next += 1) {
    const left = entries[index]; const right = entries[next];
    if (left.weekday !== right.weekday || left.status === "cancelled" || right.status === "cancelled") continue;
    const overlaps = left.startsAt < right.endsAt && left.endsAt > right.startsAt;
    if (!overlaps) continue;
    if (left.classId === right.classId) conflicts.push({ type: "CLASS", conflictingId: right.id, reason: `${left.className} сыныбы бір уақытта екі сабақта.` });
    if (left.teacherId && left.teacherId === right.teacherId) conflicts.push({ type: "TEACHER", conflictingId: right.id, reason: `${left.teacher} мұғалімі бір уақытта екі сабақта.` });
    if (left.roomId && left.roomId === right.roomId) conflicts.push({ type: "ROOM", conflictingId: right.id, reason: `${left.room} кабинеті бір уақытта екі сабақта.` });
  }
  return conflicts;
}
