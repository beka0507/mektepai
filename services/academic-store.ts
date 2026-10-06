import { DEMO_ACADEMIC_ASSIGNMENTS, DEMO_ACADEMIC_ATTENDANCE, DEMO_ACADEMIC_GRADES, DEMO_SUBMISSIONS } from "@/lib/demo/academic";
import { dispatchNotification } from "@/services/schools/operations";
import type { AcademicAssignment, AcademicAttendance, AcademicGrade, AcademicSubmission } from "@/types/academic";

export type SchoolAnnouncement = {
  id: string;
  title: string;
  body: string;
  audience: "ALL" | "TEACHERS" | "STUDENTS" | "PARENTS" | "CLASS";
  className?: string;
  publishedAt: string;
  author: string;
};

export type EmergencyAlertState = {
  active: boolean;
  title: string;
  message: string;
  severity: "IMPORTANT" | "CRITICAL";
  location: string;
  instruction: string;
  updatedAt: string;
};

type AcademicGlobalState = {
  assignments: AcademicAssignment[];
  submissions: AcademicSubmission[];
  grades: AcademicGrade[];
  attendance: AcademicAttendance[];
  announcements: SchoolAnnouncement[];
  emergencyAlert: EmergencyAlertState;
};

const globalKey = Symbol.for("mektepai.academicGlobalState");
const globalStore = globalThis as unknown as Record<symbol, AcademicGlobalState | undefined>;

function initState(): AcademicGlobalState {
  return {
    assignments: DEMO_ACADEMIC_ASSIGNMENTS.map((a) => ({ ...a })),
    submissions: DEMO_SUBMISSIONS.map((s) => ({ ...s })),
    grades: DEMO_ACADEMIC_GRADES.map((g) => ({ ...g })),
    attendance: DEMO_ACADEMIC_ATTENDANCE.map((att) => ({ ...att })),
    announcements: [
      {
        id: "ann-1",
        title: "2026–2027 оқу жылының 1-тоқсан қорытындысы",
        body: "Құрметті оқушылар мен ата-аналар! 1-тоқсанның жиынтық бағалаулары (БЖБ және ТЖБ) кестеге сай өткізіледі.",
        audience: "ALL",
        publishedAt: "2026-09-28T09:00:00+05:00",
        author: "Оқу ісі меңгерушісі: А. Омарова",
      },
      {
        id: "ann-2",
        title: "Мектепшілік шахмат турнирі",
        body: "Сенбі күні 3-қабаттың акт залында мектепшілік шахмат біріншілігі өтеді. Қатысушылар тіркелуі тиіс.",
        audience: "STUDENTS",
        className: "8А",
        publishedAt: "2026-09-29T14:30:00+05:00",
        author: "Дене шынықтыру пәні мұғалімі",
      },
    ],
    emergencyAlert: {
      active: false,
      title: "Тыныш режим",
      message: "Мектептегі жағдай қалыпты. Төтенше жағдай тіркелген жоқ.",
      severity: "IMPORTANT",
      location: "Мектеп аумағы",
      instruction: "Сабақтар кестеге сай жүргізіледі.",
      updatedAt: new Date().toISOString(),
    },
  };
}

const state: AcademicGlobalState = globalStore[globalKey] ?? (globalStore[globalKey] = initState());

/* Assignments API */
export function getStoredAssignments(): AcademicAssignment[] {
  return state.assignments;
}

export function saveAssignment(input: {
  title: string;
  subject: string;
  className: string;
  description: string;
  dueAt: string | null;
  teacher?: string;
}): AcademicAssignment {
  const newAssignment: AcademicAssignment = {
    id: `assign-${Date.now()}`,
    title: input.title,
    subject: input.subject,
    className: input.className,
    description: input.description,
    instructions: input.description,
    dueAt: input.dueAt,
    grade: null,
    maxScore: 100,
    status: "published",
    teacher: input.teacher ?? "Дана Қасымова",
  };
  state.assignments.unshift(newAssignment);
  return newAssignment;
}

/* Submissions API */
export function getStoredSubmissions(assignmentId?: string): AcademicSubmission[] {
  if (assignmentId) {
    return state.submissions.filter((s) => s.assignmentId === assignmentId);
  }
  return state.submissions;
}

export function saveSubmission(input: {
  assignmentId: string;
  studentId: string;
  studentName: string;
  content: string;
}): AcademicSubmission {
  const existingIndex = state.submissions.findIndex(
    (s) => s.assignmentId === input.assignmentId && s.studentId === input.studentId
  );

  const now = new Date().toISOString();
  if (existingIndex >= 0) {
    state.submissions[existingIndex] = {
      ...state.submissions[existingIndex],
      content: input.content,
      status: "submitted",
      submittedAt: now,
    };
    return state.submissions[existingIndex];
  }

  const newSub: AcademicSubmission = {
    id: `sub-${Date.now()}`,
    assignmentId: input.assignmentId,
    studentId: input.studentId,
    studentName: input.studentName,
    content: input.content,
    status: "submitted",
    submittedAt: now,
    score: null,
    feedback: null,
    gradedAt: null,
  };
  state.submissions.unshift(newSub);

  // Update assignment status for student view
  const assign = state.assignments.find((a) => a.id === input.assignmentId);
  if (assign) {
    assign.status = "published";
  }

  return newSub;
}

export function gradeSubmission(
  submissionId: string,
  score: number,
  feedback: string
): AcademicSubmission | null {
  const sub = state.submissions.find((s) => s.id === submissionId);
  if (!sub) return null;

  const now = new Date().toISOString();
  sub.score = score;
  sub.feedback = feedback;
  sub.status = "reviewed";
  sub.gradedAt = now;

  // Sync to grades
  const assignment = state.assignments.find((a) => a.id === sub.assignmentId);
  if (assignment) {
    assignment.grade = score;
    const newGrade: AcademicGrade = {
      id: `grade-${Date.now()}`,
      subject: assignment.subject,
      value: score,
      createdAt: now,
      feedback,
      type: "REGULAR",
      maxScore: 100,
      assignmentId: assignment.id,
      gradeType: "assignment",
    };
    state.grades.unshift(newGrade);
  }

  return sub;
}

/* Grades API */
export function getStoredGrades(subject?: string): AcademicGrade[] {
  if (subject) {
    return state.grades.filter((g) => g.subject === subject);
  }
  return state.grades;
}

/* Attendance API */
export function getStoredAttendance(classId?: string): AcademicAttendance[] {
  if (classId) {
    return state.attendance.filter((a) => a.classId === classId);
  }
  return state.attendance;
}

export function recordAttendanceEntry(input: {
  classId: string;
  status: "PRESENT" | "ABSENT" | "EXCUSED" | "LATE";
  subject?: string;
  reason?: string;
  note?: string;
  date?: string;
}): AcademicAttendance {
  const newEntry: AcademicAttendance = {
    id: `att-${Date.now()}`,
    date: input.date ?? new Date().toISOString().split("T")[0],
    subject: input.subject ?? "Информатика",
    classId: input.classId,
    status: input.status,
    recordedBy: "Дана Қасымова",
    reason: input.reason ?? input.note ?? null,
    note: input.note ?? input.reason ?? null,
    lessonId: null,
  };
  state.attendance.unshift(newEntry);
  return newEntry;
}

/* Announcements API */
export function getStoredAnnouncements(audience?: string): SchoolAnnouncement[] {
  if (audience && audience !== "ALL") {
    return state.announcements.filter((a) => a.audience === "ALL" || a.audience === audience);
  }
  return state.announcements;
}

export function saveAnnouncement(input: {
  title: string;
  body: string;
  audience: "ALL" | "TEACHERS" | "STUDENTS" | "PARENTS" | "CLASS";
  className?: string;
  author: string;
}): SchoolAnnouncement {
  const ann: SchoolAnnouncement = {
    id: `ann-${Date.now()}`,
    title: input.title,
    body: input.body,
    audience: input.audience,
    className: input.className,
    publishedAt: new Date().toISOString(),
    author: input.author,
  };
  state.announcements.unshift(ann);
  dispatchNotification(
    input.audience.toLowerCase(),
    "school",
    `Мектеп хабарландыруы: ${input.title}`,
    input.body
  );
  return ann;
}

/* Emergency Alert API */
export function getStoredEmergencyAlert(): EmergencyAlertState {
  return state.emergencyAlert;
}

export function updateEmergencyAlert(alert: Partial<EmergencyAlertState>): EmergencyAlertState {
  state.emergencyAlert = {
    ...state.emergencyAlert,
    ...alert,
    updatedAt: new Date().toISOString(),
  };
  return state.emergencyAlert;
}
