import type { Assignment, AttendanceRecord, ScheduleLesson, StudentProfile, SubjectGrade, SubjectProgress, Achievement } from "@/types/student";

export type ParentProfile = { userId: string; firstName: string; lastName: string; email: string; phone: string | null };
export type ChildLinkStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ParentChild = { student: StudentProfile; status: ChildLinkStatus; requestedAt: string };
export type ParentNotification = { id: string; title: string; description: string; category: string; read: boolean; createdAt: string };
export type ParentMessage = { id: string; subject: string; body: string; sender: string; createdAt: string };
export type ParentChildOverview = { schedule: ScheduleLesson[]; grades: SubjectGrade[]; assignments: Assignment[]; attendance: AttendanceRecord[]; progress: SubjectProgress[]; achievements: Achievement[] };
