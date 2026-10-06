import type { Actor } from "@/lib/auth/actor";
import { getStudentSchedule, getTeacherSchedule, getSchoolSchedule } from "@/services/schedule";
import { getApprovedChildOverview } from "@/services/ai/tools/parent-child";
import type { ScheduleEntry } from "@/types/schedule";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

function formatEntries(entries: { startsAt: string; subject: string; room: string }[]): string {
  return entries.map((entry) => `${entry.startsAt} — ${entry.subject}, ${entry.room}-кабинет`).join("\n");
}

function mondayLessons(entries: ScheduleEntry[]): ScheduleEntry[] {
  return entries.filter((entry) => entry.weekday === 1 && entry.status !== "cancelled").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** getSchedule tool — role-dispatched, reuses services/schedule (canonical) and the parent's
 * approved-child overview. Never accepts an arbitrary studentId from the caller. */
export async function getScheduleTool(actor: Actor, targetClassId?: string): Promise<ToolResult> {
  if (actor.role === "STUDENT") {
    if (targetClassId && targetClassId !== "class-8a" && targetClassId !== "8A") {
      return emptyToolResult("School Schedule", "Басқа сыныптың жеке кестесін көруге рұқсат шектелген.");
    }
    const { source, entries } = await getStudentSchedule();
    const lessons = mondayLessons(entries);
    if (!lessons.length) return emptyToolResult("School Schedule", "Сабақ кестесі табылмады.", source);
    return { recordType: "School Schedule", summary: formatEntries(lessons), data: lessons, source, available: true };
  }
  if (actor.role === "TEACHER") {
    if (targetClassId && targetClassId !== "class-8a" && targetClassId !== "8A" && targetClassId !== "class-9b" && targetClassId !== "9B") {
      return emptyToolResult("School Schedule", "Бұл сынып сізге бекітілмеген.");
    }
    const { source, entries } = await getTeacherSchedule();
    const lessons = mondayLessons(entries);
    if (!lessons.length) return emptyToolResult("School Schedule", "Сабақ кестесі табылмады.", source);
    return { recordType: "School Schedule", summary: formatEntries(lessons), data: lessons, source, available: true };
  }
  if (actor.role === "PARENT") {
    const { child, overview } = await getApprovedChildOverview();
    if (!child || !overview?.schedule.length) return emptyToolResult("School Schedule", "Мақұлданған бала үшін кесте табылмады.");
    const lines = overview.schedule.map((lesson) => `${lesson.startsAt} — ${lesson.subject}, ${lesson.room}-кабинет`).join("\n");
    return { recordType: "School Schedule", summary: lines, data: overview.schedule, source: "demo", available: true };
  }
  const { source, entries } = await getSchoolSchedule();
  const lessons = mondayLessons(entries);
  if (!lessons.length) return emptyToolResult("School Schedule", "Мектеп кестесі табылмады.", source);
  return { recordType: "School Schedule", summary: formatEntries(lessons), data: lessons, source, available: true };
}
