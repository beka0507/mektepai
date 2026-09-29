import { describe, expect, it } from "vitest";
import { getTeacherOverview } from "../services/teachers/overview";
import { getTeacherClasses, getTeacherMyClass } from "../services/teachers/classes";
import { hasPermission } from "../lib/auth/permissions";

describe("teacher services in demo mode", () => {
  it("returns teacher dashboard data with own lessons and alerts", async () => {
    const { source, data } = await getTeacherOverview();
    expect(source).toBe("demo");
    expect(data.profile.isClassTeacher).toBe(true);
    expect(data.lessons.length).toBeGreaterThan(0);
    expect(data.classAlerts.length).toBeGreaterThan(0);
  });

  it("returns only the demo teacher's assigned classes", async () => {
    const { classes } = await getTeacherClasses();
    expect(classes.map((item) => item.name)).toEqual(["8А", "9А", "10А"]);
  });

  it("returns Class Teacher data for the assigned class", async () => {
    const { data } = await getTeacherMyClass();
    expect(data?.classInfo.isClassTeacher).toBe(true);
    expect(data?.students.length).toBeGreaterThan(0);
  });

  it("keeps teacher operations in the centralized permission contract", () => {
    expect(hasPermission("TEACHER", "viewOwnClasses")).toBe(true);
    expect(hasPermission("TEACHER", "manageOwnGrades")).toBe(true);
    expect(hasPermission("STUDENT", "manageOwnGrades")).toBe(false);
  });
});
