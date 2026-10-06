import { describe, expect, it } from "vitest";
import {
  assignClassTeacher,
  assignTeacherClass,
  assignTeacherSubject,
  createAcademicYear,
  createSchoolClass,
  createSchoolRoom,
  createSchoolSubject,
  createTerm,
  getSchoolConfig,
  getSchoolTeachers,
  joinClassWithCode,
  reviewParentLinkRequest,
  submitParentLinkRequest,
  updateSchoolConfig,
  updateTeacherStatus,
} from "@/services/schools/operations";
import { createAssignment, getStudentAssignments } from "@/services/assignments";
import { reviewSubmission, submitAssignment } from "@/services/submissions";
import { getStudentGrades } from "@/services/students/grades";
import { getParentChildOverview } from "@/services/parents/overview";
import { recordAttendance } from "@/services/attendance";
import { getStudentAttendance } from "@/services/students/attendance";
import { getUserNotifications } from "@/services/notifications";
import { saveAnnouncement } from "@/services/academic-store";

describe("Phase 5E: Complete Role Workflows & School Operations Engine", () => {
  it("executes the complete official school end-to-end operations chain", async () => {
    // 1. Director configures school profile
    const updatedSchool = updateSchoolConfig({
      name: "№100 Инновациялық Мектеп-Лицейі",
      description: "Астана қаласының заманауи білім беру мекемесі",
      contactEmail: "info@mektep100.edu.kz",
    });
    expect(updatedSchool.name).toBe("№100 Инновациялық Мектеп-Лицейі");
    expect(getSchoolConfig().contactEmail).toBe("info@mektep100.edu.kz");

    // 2. Director creates academic year & term
    const newYear = createAcademicYear({
      name: "2026–2027",
      startDate: "2026-09-01",
      endDate: "2027-05-25",
      isActive: true,
    });
    expect(newYear.name).toBe("2026–2027");
    expect(newYear.isActive).toBe(true);

    const newTerm = createTerm({
      academicYearId: newYear.id,
      name: "1-тоқсан",
      startDate: "2026-09-01",
      endDate: "2026-11-04",
      isActive: true,
    });
    expect(newTerm.name).toBe("1-тоқсан");

    // 3. Director creates class, subject, and room
    const newClass = createSchoolClass({
      name: "10Б",
      gradeLevel: 10,
      academicYear: "2026–2027",
    });
    expect(newClass.name).toBe("10Б");
    expect(newClass.joinCode).toBe("CLASS-10Б");

    const newSubject = createSchoolSubject({
      name: "Жасанды Интеллект Негіздері",
      code: "AI-101",
    });
    expect(newSubject.code).toBe("AI-101");

    const newRoom = createSchoolRoom({
      roomNumber: "501",
      floor: 5,
      roomType: "LAB",
      capacity: 28,
    });
    expect(newRoom.roomNumber).toBe("501");

    // 4. Director manages teacher: status, subject, class, and class teacher assignment
    const teachers = getSchoolTeachers();
    const targetTeacher = teachers[0]; // "Дана Қасымова"
    expect(targetTeacher).toBeDefined();

    updateTeacherStatus(targetTeacher.id, "ACTIVE");
    assignTeacherSubject(targetTeacher.id, "Жасанды Интеллект Негіздері");
    assignTeacherClass(targetTeacher.id, "10Б");

    const ctAssignment = assignClassTeacher(targetTeacher.id, newClass.id);
    expect(ctAssignment).not.toBeNull();
    expect(ctAssignment?.teacher.classTeacherOfClassName).toBe("10Б");
    expect(ctAssignment?.schoolClass.classTeacherId).toBe(targetTeacher.userId);

    // 5. Student joins class using valid class code
    const studentId = "student-phase5e";
    const studentName = "Нұрлан Әлімов";

    const joinResult = joinClassWithCode(studentId, studentName, "CLASS-10Б");
    expect(joinResult.success).toBe(true);
    expect(joinResult.className).toBe("10Б");

    // Duplicate join test
    const duplicateJoin = joinClassWithCode(studentId, studentName, "CLASS-10Б");
    expect(duplicateJoin.success).toBe(true);
    expect(duplicateJoin.message).toContain("бұрын қосылғансыз");

    // 6. Parent submits child-link request
    const parentId = "parent-phase5e";
    const parentName = "Марат Әлімов";
    const parentEmail = "marat@mektep.kz";

    const linkReqRes = submitParentLinkRequest({
      parentId,
      parentName,
      parentEmail,
      studentIdentifier: studentName,
    });
    expect(linkReqRes.success).toBe(true);
    expect(linkReqRes.request).toBeDefined();
    const requestId = linkReqRes.request!.id;

    // 7. Class Teacher reviews and approves request
    const reviewReqRes = reviewParentLinkRequest(requestId, targetTeacher.userId, "APPROVED");
    expect(reviewReqRes.success).toBe(true);
    expect(reviewReqRes.request?.status).toBe("APPROVED");

    // 8. Teacher creates assignment for the class
    const assignment = await createAssignment({
      title: "Нейрожүйелер архитектурасын жобалау",
      subject: "Жасанды Интеллект Негіздері",
      className: "10Б",
      description: "Перцептрон моделін құрып, салмақтарды анықтаңыз.",
      instructions: "Python немесе сызба түрінде тапсырыңыз.",
      dueAt: "2026-10-30T18:00:00+05:00",
      teacher: `${targetTeacher.firstName} ${targetTeacher.lastName}`,
      grade: null,
      maxScore: 100,
      status: "published",
    });
    expect(assignment.id).toBeDefined();

    // 9. Student sees assignment and submits work
    const studentAssignments = await getStudentAssignments();
    const foundAssignment = studentAssignments.assignments.find((a) => a.id === assignment.id);
    expect(foundAssignment).toBeDefined();

    const submitRes = await submitAssignment({
      assignmentId: assignment.id,
      studentId,
      content: "Перцептрон моделі жасалды: кіріс 3, шығыс 1, дәлдік 98%.",
    });
    expect(submitRes.submission.status).toBe("submitted");

    // 10. Teacher reviews submission and assigns grade + feedback
    const gradedRes = await reviewSubmission(submitRes.submission.id, {
      score: 98,
      feedback: "Тамаша модель! Архитектура толық сәйкес келеді.",
    });
    expect(gradedRes.submission?.score).toBe(98);
    expect(gradedRes.submission?.status).toBe("reviewed");

    // 11. Student sees grade
    const studentGrades = await getStudentGrades();
    const myGrade = studentGrades.grades.find((g) => g.assignmentId === assignment.id);
    expect(myGrade).toBeDefined();
    expect(myGrade?.value).toBe(98);

    // 12. Approved Parent sees child overview & grades
    const parentOverview = await getParentChildOverview(studentId, parentId);
    expect(parentOverview.overview).not.toBeNull();
    const childGrade = parentOverview.overview?.grades.find((g) => g.assignmentId === assignment.id);
    expect(childGrade).toBeDefined();
    expect(childGrade?.value).toBe(98);

    // 13. Teacher records attendance
    const attendanceRes = await recordAttendance({
      classId: "10Б",
      status: "PRESENT",
      subject: "Жасанды Интеллект Негіздері",
      date: "2026-10-02",
      reason: "Сабақта белсенді қатысты",
      note: null,
      lessonId: null,
      recordedBy: `${targetTeacher.firstName} ${targetTeacher.lastName}`,
    });
    expect(attendanceRes.record.id).toBeDefined();

    const studentAtt = await getStudentAttendance();
    const recentAtt = studentAtt.records.find((r) => r.subject === "Жасанды Интеллект Негіздері");
    expect(recentAtt).toBeDefined();
    expect(recentAtt?.status).toBe("PRESENT");

    // 14. Notifications were dispatched across the lifecycle
    const notifications = await getUserNotifications();
    expect(notifications.notifications.length).toBeGreaterThan(0);

    const assignmentNotif = notifications.notifications.find((n) => n.title.includes("Жаңа тапсырма"));
    expect(assignmentNotif).toBeDefined();

    const gradeNotif = notifications.notifications.find((n) => n.title.includes("Тапсырмаңыз тексерілді"));
    expect(gradeNotif).toBeDefined();
    expect(gradeNotif?.message).toContain("98/100");
  });

  describe("Security, IDOR & Boundary Checks", () => {
    it("rejects invalid class codes when joining", () => {
      const res = joinClassWithCode("std-fake", "Fake Student", "INVALID-CODE-999");
      expect(res.success).toBe(false);
      expect(res.message).toContain("табылмады");
    });

    it("prevents unapproved parent from accessing child data", async () => {
      const unapprovedRes = await getParentChildOverview("unapproved-stranger-student-id");
      expect(unapprovedRes.overview).toBeNull();
    });

    it("correctly rejects or enforces parent link request review for non-existent requests", () => {
      const reviewRes = reviewParentLinkRequest("fake-req-999", "admin-id", "APPROVED");
      expect(reviewRes.success).toBe(false);
      expect(reviewRes.message).toContain("табылмады");
    });

    it("rejects non-existent teacher assignments", () => {
      const result = assignClassTeacher("non-existent-teacher-id", "cls-8a");
      expect(result).toBeNull();
    });

    it("publishes school announcement and dispatches notification to audience", async () => {
      const ann = saveAnnouncement({
        title: "Phase 5E Ресми Іске Қосу",
        body: "Мектептің толық рөлдік операциялық жүйесі енгізілді.",
        audience: "ALL",
        author: "Мектеп Директоры",
      });
      expect(ann.id).toBeDefined();

      const notifs = await getUserNotifications();
      const annNotif = notifs.notifications.find((n) => n.title.includes("Phase 5E Ресми Іске Қосу"));
      expect(annNotif).toBeDefined();
    });
  });
});
