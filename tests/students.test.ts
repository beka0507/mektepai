import { describe, expect, it } from "vitest";
import { getStudentProfile } from "../services/students/profile";
import { getStudentSchedule } from "../services/students/schedule";
import { getStudentAssignments, getStudentAssignmentById } from "../services/students/assignments";
import { getStudentGrades } from "../services/students/grades";
import { getStudentAttendance } from "../services/students/attendance";
import { getStudentAchievements } from "../services/students/achievements";
import { getStudentProgress } from "../services/students/progress";
import { computeStreak, computeSubjectProgress, percentToBaha } from "../lib/students/compute-progress";

describe("student services in demo mode (no Supabase configured)", () => {
  it("returns the demo profile scoped to a single fictional student", async () => {
    const { source, profile } = await getStudentProfile();
    expect(source).toBe("demo");
    expect(profile.userId).toBe("demo-student");
    expect(profile.className).toBe("8А");
  });

  it("returns a non-empty demo weekly schedule", async () => {
    const { source, lessons } = await getStudentSchedule();
    expect(source).toBe("demo");
    expect(lessons.length).toBeGreaterThan(0);
  });

  it("derives assignment status from grade and due date", async () => {
    const { assignments } = await getStudentAssignments();
    const graded = assignments.find((a) => a.grade != null);
    const overdue = assignments.find((a) => a.status === "OVERDUE");
    expect(graded?.status).toBe("GRADED");
    expect(overdue).toBeDefined();
  });

  it("looks up a single demo assignment by id", async () => {
    const { assignments } = await getStudentAssignments();
    const { assignment } = await getStudentAssignmentById(assignments[0].id);
    expect(assignment?.id).toBe(assignments[0].id);
  });

  it("returns demo grades with feedback for at least one entry", async () => {
    const { grades } = await getStudentGrades();
    expect(grades.some((grade) => Boolean(grade.feedback))).toBe(true);
  });

  it("returns demo attendance including an absence", async () => {
    const { records } = await getStudentAttendance();
    expect(records.some((record) => record.status === "ABSENT")).toBe(true);
  });

  it("returns demo achievements", async () => {
    const { achievements } = await getStudentAchievements();
    expect(achievements.length).toBeGreaterThan(0);
  });

  it("computes per-subject progress and a streak from the same demo data", async () => {
    const { subjects, streak } = await getStudentProgress();
    expect(subjects.length).toBeGreaterThan(0);
    expect(streak).toBeGreaterThanOrEqual(0);
  });
});

describe("compute-progress", () => {
  it("averages grades per subject and counts completed assignments", () => {
    const result = computeSubjectProgress(
      [
        { id: "1", subject: "Математика", type: "REGULAR", value: 80, feedback: null, createdAt: "2026-09-01" },
        { id: "2", subject: "Математика", type: "REGULAR", value: 90, feedback: null, createdAt: "2026-09-02" },
      ],
      [
        { id: "a1", subject: "Математика", title: "t", description: "", dueAt: null, status: "SUBMITTED", grade: null },
        { id: "a2", subject: "Математика", title: "t2", description: "", dueAt: null, status: "PENDING", grade: null },
      ],
      [],
    );
    expect(result[0].averageGrade).toBe(85);
    expect(result[0].completedAssignments).toBe(1);
    expect(result[0].totalAssignments).toBe(2);
  });

  it("breaks the streak at the first absence going backward from the most recent day", () => {
    const streak = computeStreak([
      { id: "1", date: "2026-09-24", subject: "x", status: "ABSENT", note: null },
      { id: "2", date: "2026-09-25", subject: "x", status: "PRESENT", note: null },
      { id: "3", date: "2026-09-26", subject: "x", status: "PRESENT", note: null },
    ]);
    expect(streak).toBe(2);
  });

  it("maps percentage scores to the 5-point Kazakhstani grade scale", () => {
    expect(percentToBaha(95)).toBe(5);
    expect(percentToBaha(70)).toBe(4);
    expect(percentToBaha(50)).toBe(3);
    expect(percentToBaha(20)).toBe(2);
  });
});
