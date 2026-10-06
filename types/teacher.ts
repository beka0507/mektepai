import type { Assignment, AttendanceRecord, StudentProfile } from "@/types/student";

export type TeacherProfile = {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  subjects: string[];
  isClassTeacher: boolean;
};

export type TeacherClass = {
  id: string;
  name: string;
  academicYear: string;
  subject: string;
  room: string;
  studentCount: number;
  isClassTeacher: boolean;
};

export type TeacherLesson = {
  id: string;
  title: string;
  subject: string;
  className: string;
  room: string;
  startsAt: string;
  endsAt: string;
};

export type TeacherMaterial = {
  id: string;
  title: string;
  description: string;
  subject: string;
  className: string;
  mimeType: string;
};

export type TeacherOverview = {
  profile: TeacherProfile;
  classes: TeacherClass[];
  lessons: TeacherLesson[];
  assignments: Assignment[];
  pendingSubmissions: number;
  classAlerts: string[];
};

export type MyClassData = {
  classInfo: TeacherClass;
  students: StudentProfile[];
  attendance: AttendanceRecord[];
  parentLinkRequests?: import("@/types/operations").ParentLinkRequestItem[];
  announcements?: import("@/services/academic-store").SchoolAnnouncement[];
};
