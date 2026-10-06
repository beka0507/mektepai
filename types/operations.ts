export type SchoolConfig = {
  id: string;
  name: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  website: string;
  updatedAt: string;
};

export type AcademicYearItem = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

export type TermItem = {
  id: string;
  academicYearId: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

export type SchoolClassItem = {
  id: string;
  name: string;
  gradeLevel: number;
  academicYear: string;
  joinCode: string;
  classTeacherId: string | null;
  classTeacherName: string | null;
  studentCount: number;
  status: "ACTIVE" | "ARCHIVED";
};

export type SubjectItem = {
  id: string;
  name: string;
  code: string;
  status: "ACTIVE" | "INACTIVE";
};

export type RoomItem = {
  id: string;
  roomNumber: string;
  floor: number;
  roomType: "CLASSROOM" | "LAB" | "SPORTS" | "HALL" | "LIBRARY";
  capacity: number;
};

export type TeacherStatus = "REGISTER" | "PENDING" | "APPROVED" | "ACTIVE";

export type TeacherItem = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: TeacherStatus;
  subjects: string[];
  classes: string[];
  classTeacherOfClassId: string | null;
  classTeacherOfClassName: string | null;
};

export type ParentLinkRequestItem = {
  id: string;
  parentId: string;
  parentName: string;
  parentEmail: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedAt: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
};
