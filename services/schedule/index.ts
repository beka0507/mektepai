import { DEMO_SCHEDULE_ENTRIES, detectDemoConflicts } from "@/lib/demo/schedule";
export { detectDemoConflicts } from "@/lib/demo/schedule";
import type { ScheduleConflict, ScheduleEntry, ScheduleRole, ScheduleStatus } from "@/types/schedule";

export type ScheduleResult = { source: "demo" | "supabase"; entries: ScheduleEntry[] };

function demoForRole(role: ScheduleRole): ScheduleEntry[] {
  if (role === "STUDENT") return DEMO_SCHEDULE_ENTRIES.filter((entry) => entry.classId === "class-8a");
  if (role === "TEACHER") return DEMO_SCHEDULE_ENTRIES.filter((entry) => entry.teacherId === "demo-teacher");
  return DEMO_SCHEDULE_ENTRIES;
}

export async function getStudentSchedule(): Promise<ScheduleResult> {
  return { source: "demo", entries: demoForRole("STUDENT") };
}
export async function getTeacherSchedule(): Promise<ScheduleResult> {
  return { source: "demo", entries: demoForRole("TEACHER") };
}
export async function getParentSchedule(studentId?: string): Promise<ScheduleResult> {
  void studentId;
  return { source: "demo", entries: demoForRole("PARENT") };
}
export async function getSchoolSchedule(): Promise<ScheduleResult> {
  return { source: "demo", entries: DEMO_SCHEDULE_ENTRIES };
}
export async function createScheduleEntry(input: Omit<ScheduleEntry, "id">): Promise<{ ok: boolean; conflicts: ScheduleConflict[] }> {
  const conflicts = detectDemoConflicts([...DEMO_SCHEDULE_ENTRIES, { ...input, id: "new-entry" }]);
  return { ok: conflicts.length === 0, conflicts };
}
export async function updateScheduleEntry(id: string, patch: Partial<ScheduleEntry>): Promise<{ ok: boolean; conflicts: ScheduleConflict[] }> {
  const entries = DEMO_SCHEDULE_ENTRIES.map((entry) => entry.id === id ? { ...entry, ...patch } : entry);
  const conflicts = detectDemoConflicts(entries);
  return { ok: conflicts.length === 0, conflicts };
}
export async function cancelScheduleEntry(id: string): Promise<{ ok: boolean }> {
  return { ok: DEMO_SCHEDULE_ENTRIES.some((entry) => entry.id === id) };
}
export async function detectScheduleConflicts(entries = DEMO_SCHEDULE_ENTRIES): Promise<ScheduleConflict[]> {
  return detectDemoConflicts(entries);
}
export const scheduleStatusLabels: Record<ScheduleStatus, string> = { scheduled: "Жоспарланған", cancelled: "Болдырылмаған", moved: "Ауыстырылған", substitute: "Ауыстырушы мұғалім" };
