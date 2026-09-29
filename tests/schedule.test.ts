import { describe, expect, it } from "vitest";
import { detectDemoConflicts, getParentSchedule, getSchoolSchedule, getStudentSchedule, getTeacherSchedule } from "../services/schedule";
import { DEMO_SCHEDULE_ENTRIES } from "../lib/demo/schedule";

describe("unified schedule access", () => {
  it("serves the same canonical demo source to student, teacher, and parent adapters", async () => {
    const student = await getStudentSchedule();
    const teacher = await getTeacherSchedule();
    const parent = await getParentSchedule("demo-student");
    expect(student.source).toBe("demo");
    expect(teacher.entries.every((entry) => entry.teacherId === "demo-teacher")).toBe(true);
    expect(parent.entries.length).toBeGreaterThan(0);
  });
  it("keeps deputy/director school overview broader than teacher scope", async () => {
    const school = await getSchoolSchedule();
    expect(school.entries.length).toBeGreaterThan((await getTeacherSchedule()).entries.length);
  });
  it("detects class, teacher, and room conflicts", async () => {
    const conflict = { ...DEMO_SCHEDULE_ENTRIES[0], id: "conflict", startsAt: "08:15", endsAt: "08:30" };
    const conflicts = detectDemoConflicts([...DEMO_SCHEDULE_ENTRIES, conflict]);
    expect(conflicts.map((item) => item.type)).toContain("CLASS");
    expect(conflicts.map((item) => item.type)).toContain("TEACHER");
    expect(conflicts.map((item) => item.type)).toContain("ROOM");
  });
  it("preserves cancelled, moved, and substitute statuses", () => {
    expect(DEMO_SCHEDULE_ENTRIES.map((entry) => entry.status)).toEqual(expect.arrayContaining(["cancelled", "moved", "substitute"]));
    expect(DEMO_SCHEDULE_ENTRIES.find((entry) => entry.status === "substitute")?.substituteTeacher).toBeTruthy();
  });
});
