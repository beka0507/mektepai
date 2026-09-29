import { describe, expect, it } from "vitest";
import { getStudentAssignments } from "../services/assignments";
import { getAssignmentSubmissions, submitAssignment } from "../services/submissions";
import { getStudentGrades, getSubjectSummary } from "../services/grades";
import { getAttendanceSummary } from "../services/attendance";
import { calculateAssignmentCompletion, getStudentProgress } from "../services/progress";

describe("Unified Academic Core", () => {
  it("exposes published assignments through the canonical assignment service", async () => {
    const { assignments } = await getStudentAssignments();
    expect(assignments.every(a => a.status === "published")).toBe(true);
    expect(assignments[0].maxScore).toBe(100);
  });
  it("keeps submissions linked to an assignment and student", async () => {
    const { submissions } = await getAssignmentSubmissions("a-inf-1");
    expect(submissions[0].assignmentId).toBe("a-inf-1");
    const result = await submitAssignment({ assignmentId: "a-math-1", studentId: "demo-student", content: "Жауап" });
    expect(result.submission.studentId).toBe("demo-student");
  });
  it("calculates factual subject grade summaries without prediction", async () => {
    const { grades } = await getStudentGrades();
    expect(grades.some(g => g.gradeType === "БЖБ" || g.gradeType === "ТЖБ")).toBe(true);
    expect((await getSubjectSummary("Информатика")).average).toBeGreaterThan(0);
  });
  it("summarizes attendance and assignment completion", async () => {
    const attendance = await getAttendanceSummary();
    expect(attendance.percentage).toBeGreaterThanOrEqual(0);
    expect(calculateAssignmentCompletion().total).toBeGreaterThan(0);
  });
  it("builds progress from canonical academic services", async () => {
    const progress = await getStudentProgress();
    expect(progress.subjects.length).toBeGreaterThan(0);
    expect(progress.streak).toBeGreaterThanOrEqual(0);
  });
});
