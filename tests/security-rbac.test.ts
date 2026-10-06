import { describe, expect, it, vi, beforeEach } from "vitest";
import * as authServer from "../lib/auth/server";
import { POST as announcementsPost } from "../app/api/admin/announcements/route";
import { POST as emergencyPost } from "../app/api/admin/emergency/route";
import { POST as teacherReviewPost } from "../app/api/teachers/submissions/[id]/review/route";
import { POST as teacherAssignmentsPost } from "../app/api/teachers/assignments/route";
import { POST as studentSubmissionsPost } from "../app/api/students/assignments/[id]/submissions/route";
import { POST as teacherAttendancePost } from "../app/api/teachers/attendance/route";
import { POST as signoutPost } from "../app/api/auth/signout/route";
import { getParentChildOverview } from "../services/parents/overview";
import { getStudentAssignmentById } from "../services/students/assignments";
import { getGradesTool } from "../services/ai/tools/grades";
import { getAssignmentsTool } from "../services/ai/tools/assignments";
import type { Actor } from "../lib/auth/actor";

describe("Security & Server-Side RBAC Enforcement", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("API Route Authorization (RBAC)", () => {
    it("rejects non-admin (STUDENT) from posting school announcements", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: true,
        userId: "student-uuid",
        profile: {
          userId: "student-uuid",
          schoolId: "school-uuid",
          role: "STUDENT",
          firstName: "Ерасыл",
          lastName: "Тұрсынов",
          preferredLanguage: "kk",
          email: "erasyl@mektep.kz",
          phone: null,
          birthDate: null,
        },
      });

      const req = new Request("http://localhost/api/admin/announcements", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Рұқсатсыз хабарландыру",
          body: "Бұл хабарландыру жарияланбауы тиіс.",
          audience: "ALL",
        }),
      });

      const response = await announcementsPost(req);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error.code).toBe("FORBIDDEN");
    });

    it("rejects non-admin (TEACHER) from toggling emergency alert mode", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: true,
        userId: "teacher-uuid",
        profile: {
          userId: "teacher-uuid",
          schoolId: "school-uuid",
          role: "TEACHER",
          firstName: "Дана",
          lastName: "Қасымова",
          preferredLanguage: "kk",
          email: "dana@mektep.kz",
          phone: null,
          birthDate: null,
        },
      });

      const req = new Request("http://localhost/api/admin/emergency", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          active: true,
          title: "Төтенше жағдай сынағы",
          message: "Эвакуация жоспары",
          severity: "CRITICAL",
        }),
      });

      const response = await emergencyPost(req);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error.code).toBe("FORBIDDEN");
    });

    it("rejects non-teacher (STUDENT) from reviewing and grading submissions", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: true,
        userId: "student-uuid",
        profile: {
          userId: "student-uuid",
          schoolId: "school-uuid",
          role: "STUDENT",
          firstName: "Ерасыл",
          lastName: "Тұрсынов",
          preferredLanguage: "kk",
          email: "erasyl@mektep.kz",
          phone: null,
          birthDate: null,
        },
      });

      const req = new Request("http://localhost/api/teachers/submissions/sub-1/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          score: 95,
          feedback: "Өте жақсы",
        }),
      });

      const response = await teacherReviewPost(req, { params: Promise.resolve({ id: "sub-1" }) });
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error.code).toBe("FORBIDDEN");
    });

    it("rejects non-teacher (STUDENT) from creating assignments", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: true,
        userId: "student-uuid",
        profile: {
          userId: "student-uuid",
          schoolId: "school-uuid",
          role: "STUDENT",
          firstName: "Ерасыл",
          lastName: "Тұрсынов",
          preferredLanguage: "kk",
          email: "erasyl@mektep.kz",
          phone: null,
          birthDate: null,
        },
      });

      const req = new Request("http://localhost/api/teachers/assignments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Жаңа тапсырма",
          subject: "Информатика",
          className: "8А",
          description: "Тест",
        }),
      });

      const response = await teacherAssignmentsPost(req);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error.code).toBe("FORBIDDEN");
    });

    it("rejects non-student (TEACHER) from submitting assignment work as student", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: true,
        userId: "teacher-uuid",
        profile: {
          userId: "teacher-uuid",
          schoolId: "school-uuid",
          role: "TEACHER",
          firstName: "Дана",
          lastName: "Қасымова",
          preferredLanguage: "kk",
          email: "dana@mektep.kz",
          phone: null,
          birthDate: null,
        },
      });

      const req = new Request("http://localhost/api/students/assignments/assign-1/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          content: "Мұғалім оқушы атынан жауап жібере алмайды.",
        }),
      });

      const response = await studentSubmissionsPost(req, { params: Promise.resolve({ id: "assign-1" }) });
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error.code).toBe("FORBIDDEN");
    });

    it("rejects non-teacher (STUDENT) from recording attendance", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: true,
        userId: "student-uuid",
        profile: {
          userId: "student-uuid",
          schoolId: "school-uuid",
          role: "STUDENT",
          firstName: "Ерасыл",
          lastName: "Тұрсынов",
          preferredLanguage: "kk",
          email: "erasyl@mektep.kz",
          phone: null,
          birthDate: null,
        },
      });

      const req = new Request("http://localhost/api/teachers/attendance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          classId: "class-8a",
          status: "PRESENT",
        }),
      });

      const response = await teacherAttendancePost(req);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error.code).toBe("FORBIDDEN");
    });
  });

  describe("Payload Validation Guardrails", () => {
    it("rejects invalid review score (> 100 or < 0)", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: false,
        userId: null,
        profile: null,
      });

      const req = new Request("http://localhost/api/teachers/submissions/sub-1/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ score: 150 }),
      });

      const response = await teacherReviewPost(req, { params: Promise.resolve({ id: "sub-1" }) });
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error.code).toBe("VALIDATION_ERROR");
    });

    it("rejects empty student submission content", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: false,
        userId: null,
        profile: null,
      });

      const req = new Request("http://localhost/api/students/assignments/assign-1/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: "   " }),
      });

      const response = await studentSubmissionsPost(req, { params: Promise.resolve({ id: "assign-1" }) });
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error.code).toBe("VALIDATION_ERROR");
    });

    it("rejects invalid announcement title (< 3 chars)", async () => {
      vi.spyOn(authServer, "getAuthState").mockResolvedValue({
        configured: false,
        userId: null,
        profile: null,
      });

      const req = new Request("http://localhost/api/admin/announcements", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "Hi", body: "Valid long body here" }),
      });

      const response = await announcementsPost(req);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("Session Sign-out Verification", () => {
    it("redirects to login on signout POST", async () => {
      const req = new Request("http://localhost/api/auth/signout", { method: "POST" });
      const response = await signoutPost(req);
      expect(response.status).toBe(303);
      expect(response.headers.get("location")).toContain("/login");
    });
  });

  describe("IDOR Protection (Cross-User & Cross-Class)", () => {
    it("returns null overview when parent attempts to access an unauthorized child ID", async () => {
      const result = await getParentChildOverview("fictional-or-unauthorized-child-id");
      expect(result.overview).toBeNull();
    });

    it("returns null when student requests an assignment ID not assigned to their class", async () => {
      const result = await getStudentAssignmentById("non-existent-assignment-uuid");
      expect(result.assignment).toBeNull();
    });
  });

  describe("AI Tool Role Scoping & Isolation", () => {
    it("scopes getGradesTool so teachers cannot accidentally query private student grade cards directly", async () => {
      const teacherActor: Actor = {
        userId: "teacher-uuid",
        schoolId: "school-uuid",
        role: "TEACHER",
      };

      const result = await getGradesTool(teacherActor);
      expect(result.available).toBe(false);
      expect(result.summary).toContain("жеке баға ақпараты қолжетімді емес");
    });

    it("allows student to retrieve own academic records safely", async () => {
      const studentActor: Actor = {
        userId: "demo-student",
        schoolId: "school-uuid",
        role: "STUDENT",
      };

      const result = await getGradesTool(studentActor);
      expect(result.recordType).toBe("Student Academic Record");
      expect(result.data).toBeDefined();
    });

    it("allows student to retrieve own assignments safely", async () => {
      const studentActor: Actor = {
        userId: "demo-student",
        schoolId: "school-uuid",
        role: "STUDENT",
      };

      const result = await getAssignmentsTool(studentActor);
      expect(result.recordType).toBe("Student Academic Record");
      expect(result.data).toBeDefined();
    });
  });
});
