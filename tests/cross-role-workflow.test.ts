import { describe, expect, it } from "vitest";
import { getStoredEmergencyAlert, updateEmergencyAlert } from "../services/academic-store";
import { createAssignment } from "../services/assignments";
import { submitAssignment, reviewSubmission } from "../services/submissions";
import { getStudentAssignments } from "../services/students/assignments";
import { getStudentGrades } from "../services/students/grades";
import { getStudentAttendance } from "../services/students/attendance";
import { getParentChildOverview } from "../services/parents/overview";
import { getTeacherOverview } from "../services/teachers/overview";
import { recordAttendance } from "../services/attendance";
import { getNotificationsTool } from "../services/ai/tools/notifications";

describe("Cross-Role Data Workflow (End-to-End)", () => {
  it("allows teacher to create an assignment which immediately reflects in student and parent views", async () => {
    const newAssignment = await createAssignment({
      title: "Python шартты операторлары практикалық жұмыс",
      subject: "Информатика",
      className: "8А",
      description: "if-elif-else конструкцияларын пайдаланып, 3 есепті шығару.",
      dueAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      teacher: "Дана Қасымова",
      status: "published",
      grade: null,
      maxScore: 100,
      instructions: "Кодты толық жазыңыз.",
    });

    expect(newAssignment.id).toBeDefined();

    // Student view
    const studentRes = await getStudentAssignments();
    const studentAssign = studentRes.assignments.find((a) => a.id === newAssignment.id);
    expect(studentAssign).toBeDefined();
    expect(studentAssign?.title).toBe("Python шартты операторлары практикалық жұмыс");
    expect(studentAssign?.status).toBe("PENDING");

    // Parent view
    const parentRes = await getParentChildOverview("demo-student");
    expect(parentRes.overview).not.toBeNull();
    const parentAssign = parentRes.overview?.assignments.find((a) => a.id === newAssignment.id);
    expect(parentAssign).toBeDefined();
  });

  it("allows student to submit work and teacher to review, grade, and propagate grade to student and parent", async () => {
    // 1. Create a test assignment
    const assign = await createAssignment({
      title: "Физика: Архимед заңы есептері",
      subject: "Физика",
      className: "8А",
      description: "Күштер теңдеуін құрыңыз.",
      dueAt: "2026-10-20T18:00:00+05:00",
      teacher: "Б. Сейітов",
      status: "published",
      grade: null,
      maxScore: 100,
      instructions: "Формуланы көрсетіңіз.",
    });

    // 2. Student submits
    const subRes = await submitAssignment({
      assignmentId: assign.id,
      studentId: "demo-student",
      content: "F_A = rho * g * V формуласымен есеп шығарылды. Нәтижесі: 45 Н.",
    });
    expect(subRes.submission.status).toBe("submitted");

    // Student view status is now SUBMITTED
    const studentAfterSubmit = await getStudentAssignments();
    const myAssign = studentAfterSubmit.assignments.find((a) => a.id === assign.id);
    expect(myAssign?.status).toBe("SUBMITTED");

    // Teacher overview shows pending submissions
    const teacherOverview = await getTeacherOverview();
    expect(teacherOverview.data.pendingSubmissions).toBeGreaterThan(0);

    // 3. Teacher reviews and grades
    const reviewRes = await reviewSubmission(subRes.submission.id, {
      score: 95,
      feedback: "Өте жақсы шешім! Формула мен есептеу дұрыс орындалған.",
    });
    expect(reviewRes.submission?.score).toBe(95);
    expect(reviewRes.submission?.status).toBe("reviewed");

    // 4. Student sees GRADED status and new grade
    const studentAfterGrade = await getStudentAssignments();
    const gradedAssign = studentAfterGrade.assignments.find((a) => a.id === assign.id);
    expect(gradedAssign?.status).toBe("GRADED");
    expect(gradedAssign?.grade).toBe(95);

    const gradesRes = await getStudentGrades();
    const physicsGrade = gradesRes.grades.find((g) => g.subject === "Физика" && g.value === 95);
    expect(physicsGrade).toBeDefined();
    expect(physicsGrade?.feedback).toContain("Өте жақсы шешім");

    // 5. Parent sees child's new grade
    const parentOverview = await getParentChildOverview("demo-student");
    const parentGrade = parentOverview.overview?.grades.find((g) => g.subject === "Физика" && g.value === 95);
    expect(parentGrade).toBeDefined();
  });

  it("records attendance which dynamically updates student and parent records", async () => {
    const today = new Date().toISOString().split("T")[0];
    const newAtt = await recordAttendance({
      classId: "class-8a",
      subject: "Информатика",
      status: "PRESENT",
      date: today,
      reason: "Сабаққа уақытында қатысты",
      note: "Сабаққа уақытында қатысты",
      recordedBy: "Дана Қасымова",
      lessonId: null,
    });

    expect(newAtt.record.id).toBeDefined();

    const studentAtt = await getStudentAttendance();
    expect(studentAtt.records.some((r) => r.id === newAtt.record.id)).toBe(true);

    const parentOverview = await getParentChildOverview("demo-student");
    expect(parentOverview.overview?.attendance.some((r) => r.id === newAtt.record.id)).toBe(true);
  });

  it("handles Director Emergency Mode and broadcasts to AI notifications", async () => {
    // 1. Activate Emergency Mode
    updateEmergencyAlert({
      active: true,
      title: "Эвакуациялық жаттығу",
      message: "Мектепте жоспарлы қауіпсіздік жаттығуы өтуде.",
      severity: "CRITICAL",
      location: "Басты ғимарат",
      instruction: "1-эвакуациялық шығысқа бағытталыңыз.",
    });

    const alert = getStoredEmergencyAlert();
    expect(alert.active).toBe(true);
    expect(alert.title).toBe("Эвакуациялық жаттығу");

    // 2. AI notification tool includes the emergency alert
    const aiToolRes = await getNotificationsTool({ role: "STUDENT", userId: "demo-student", schoolId: "demo-school-001" });
    expect(aiToolRes.available).toBe(true);
    expect(aiToolRes.summary).toContain("ТӨТЕНШЕ ЖАҒДАЙ");
    expect(aiToolRes.summary).toContain("Эвакуациялық жаттығу");

    // 3. Reset Emergency Mode back to normal
    updateEmergencyAlert({
      active: false,
      title: "Тыныш режим",
      message: "Мектептегі жағдай қалыпты.",
    });
    expect(getStoredEmergencyAlert().active).toBe(false);
  });
});
