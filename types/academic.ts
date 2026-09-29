import type { Assignment, AttendanceRecord, GradeType, SubjectGrade } from "@/types/student";

export type AcademicAssignmentStatus = "draft" | "published" | "closed" | "archived";
export type SubmissionStatus = "not_submitted" | "submitted" | "late" | "reviewed" | "returned";
export type AcademicAttendanceStatus = "PRESENT" | "ABSENT" | "EXCUSED" | "LATE";
export type AcademicAssignment = Omit<Assignment, "status"> & { instructions: string; maxScore: number; status: AcademicAssignmentStatus; teacher: string; className: string };
export type AcademicSubmission = { id: string; assignmentId: string; studentId: string; studentName: string; content: string; submittedAt: string | null; status: SubmissionStatus; score: number | null; feedback: string | null; gradedAt: string | null };
export type AcademicGrade = SubjectGrade & { maxScore: number; assignmentId: string | null; gradeType: GradeType | "БЖБ" | "ТЖБ" | "assignment" | "daily" | "exam" | "other" };
export type AcademicAttendance = Omit<AttendanceRecord, "status"> & { classId: string; status: "PRESENT" | "ABSENT" | "EXCUSED" | "LATE"; recordedBy: string | null; reason: string | null; lessonId: string | null };
