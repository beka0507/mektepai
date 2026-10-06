export type ScheduleLesson = {
  id: string;
  dayOfWeek: number;
  startsAt: string;
  endsAt: string;
  subject: string;
  teacher: string;
  room: string;
};

export type AssignmentStatus = "PENDING" | "SUBMITTED" | "OVERDUE" | "GRADED";

export type Assignment = {
  id: string;
  subject: string;
  title: string;
  description: string;
  dueAt: string | null;
  status: AssignmentStatus;
  grade: number | null;
};

export type GradeType = "BJB" | "TJB" | "REGULAR";

export type SubjectGrade = {
  id: string;
  subject: string;
  type: GradeType;
  value: number;
  feedback: string | null;
  createdAt: string;
  assignmentId?: string | null;
};

export type AttendanceStatus = "PRESENT" | "EXCUSED" | "ABSENT";

export type AttendanceRecord = {
  id: string;
  date: string;
  subject: string;
  status: AttendanceStatus;
  note: string | null;
};

export type SubjectProgress = {
  subject: string;
  averageGrade: number;
  completedAssignments: number;
  totalAssignments: number;
  attendanceRate: number;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
};

export type StudentProfile = {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  birthDate: string | null;
  schoolName: string;
  className: string | null;
};
