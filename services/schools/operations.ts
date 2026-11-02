import { DEFAULT_SCHOOL_NAME } from "@/config/school";
import { DEMO_STUDENT_PROFILE } from "@/lib/demo/student";
import type {
  AcademicYearItem,
  ParentLinkRequestItem,
  RoomItem,
  SchoolClassItem,
  SchoolConfig,
  SubjectItem,
  TeacherItem,
  TermItem,
} from "@/types/operations";
import type { Notification } from "@/types/notification";

type OperationsGlobalState = {
  schoolConfig: SchoolConfig;
  academicYears: AcademicYearItem[];
  terms: TermItem[];
  classes: SchoolClassItem[];
  subjects: SubjectItem[];
  rooms: RoomItem[];
  teachers: TeacherItem[];
  classMemberships: Array<{ classId: string; studentId: string; studentName: string; joinedAt: string }>;
  parentLinkRequests: ParentLinkRequestItem[];
  notifications: Notification[];
};

const globalKey = Symbol.for("mektepai.schoolOperationsState");
const globalStore = globalThis as unknown as Record<symbol, OperationsGlobalState | undefined>;

function initState(): OperationsGlobalState {
  return {
    schoolConfig: {
      id: "sch-main",
      name: DEFAULT_SCHOOL_NAME,
      description: "Заманауи сандық білім беру ортасы мен оқу процесін басқару жүйесі.",
      contactEmail: "info@mektep.edu.kz",
      contactPhone: "+7 (7172) 55-00-11",
      address: "Қазақстан Республикасы, Астана қ.",
      website: "https://mektep.edu.kz",
      updatedAt: new Date().toISOString(),
    },
    academicYears: [
      {
        id: "ay-2026-2027",
        name: "2026–2027",
        startDate: "2026-09-01",
        endDate: "2027-05-25",
        isActive: true,
      },
      {
        id: "ay-2025-2026",
        name: "2025–2026",
        startDate: "2025-09-01",
        endDate: "2026-05-25",
        isActive: false,
      },
    ],
    terms: [
      { id: "term-1", academicYearId: "ay-2026-2027", name: "1-тоқсан", startDate: "2026-09-01", endDate: "2026-11-04", isActive: true },
      { id: "term-2", academicYearId: "ay-2026-2027", name: "2-тоқсан", startDate: "2026-11-14", endDate: "2026-12-30", isActive: false },
      { id: "term-3", academicYearId: "ay-2026-2027", name: "3-тоқсан", startDate: "2027-01-08", endDate: "2027-03-20", isActive: false },
      { id: "term-4", academicYearId: "ay-2026-2027", name: "4-тоқсан", startDate: "2027-04-01", endDate: "2027-05-25", isActive: false },
    ],
    classes: [
      {
        id: "cls-8a",
        name: "8А",
        gradeLevel: 8,
        academicYear: "2026–2027",
        joinCode: "CLASS-8A",
        classTeacherId: "demo-teacher",
        classTeacherName: "Дана Қасымова",
        studentCount: 24,
        status: "ACTIVE",
      },
      {
        id: "cls-8b",
        name: "8Б",
        gradeLevel: 8,
        academicYear: "2026–2027",
        joinCode: "CLASS-8B",
        classTeacherId: null,
        classTeacherName: null,
        studentCount: 22,
        status: "ACTIVE",
      },
      {
        id: "cls-9a",
        name: "9А",
        gradeLevel: 9,
        academicYear: "2026–2027",
        joinCode: "CLASS-9A",
        classTeacherId: null,
        classTeacherName: null,
        studentCount: 25,
        status: "ACTIVE",
      },
      {
        id: "cls-10a",
        name: "10А",
        gradeLevel: 10,
        academicYear: "2026–2027",
        joinCode: "CLASS-10A",
        classTeacherId: null,
        classTeacherName: null,
        studentCount: 20,
        status: "ACTIVE",
      },
    ],
    subjects: [
      { id: "sub-inf", name: "Информатика", code: "INF", status: "ACTIVE" },
      { id: "sub-alg", name: "Алгебра", code: "ALG", status: "ACTIVE" },
      { id: "sub-geo", name: "Геометрия", code: "GEO", status: "ACTIVE" },
      { id: "sub-phy", name: "Физика", code: "PHY", status: "ACTIVE" },
      { id: "sub-kaz", name: "Қазақ тілі", code: "KAZ", status: "ACTIVE" },
      { id: "sub-eng", name: "Ағылшын тілі", code: "ENG", status: "ACTIVE" },
    ],
    rooms: [
      { id: "rm-304", roomNumber: "304", floor: 3, roomType: "LAB", capacity: 25 },
      { id: "rm-305", roomNumber: "305", floor: 3, roomType: "CLASSROOM", capacity: 30 },
      { id: "rm-201", roomNumber: "201", floor: 2, roomType: "CLASSROOM", capacity: 30 },
      { id: "rm-102", roomNumber: "102", floor: 1, roomType: "SPORTS", capacity: 50 },
    ],
    teachers: [
      {
        id: "tch-1",
        userId: "demo-teacher",
        firstName: "Дана",
        lastName: "Қасымова",
        email: "teacher@mektep.kz",
        phone: "+7 701 555 1234",
        status: "ACTIVE",
        subjects: ["Информатика"],
        classes: ["8А", "9А", "10А"],
        classTeacherOfClassId: "cls-8a",
        classTeacherOfClassName: "8А",
      },
      {
        id: "tch-2",
        userId: "teacher-2",
        firstName: "Бауыржан",
        lastName: "Сейітов",
        email: "b.seitov@mektep.kz",
        phone: "+7 702 444 5678",
        status: "APPROVED",
        subjects: ["Физика"],
        classes: ["8А", "8Б"],
        classTeacherOfClassId: null,
        classTeacherOfClassName: null,
      },
      {
        id: "tch-3",
        userId: "teacher-3",
        firstName: "Айнұр",
        lastName: "Сапарова",
        email: "a.saparova@mektep.kz",
        phone: "+7 703 333 9988",
        status: "PENDING",
        subjects: ["Алгебра"],
        classes: [],
        classTeacherOfClassId: null,
        classTeacherOfClassName: null,
      },
    ],
    classMemberships: [
      {
        classId: "cls-8a",
        studentId: "demo-student",
        studentName: "Әлихан Сейітов",
        joinedAt: "2026-09-01T08:00:00Z",
      },
    ],
    parentLinkRequests: [
      {
        id: "req-1",
        parentId: "demo-parent",
        parentName: "Гүлнар Омарова",
        parentEmail: "parent@mektep.kz",
        studentId: "demo-student",
        studentName: "Әлихан Сейітов",
        classId: "cls-8a",
        className: "8А",
        status: "APPROVED",
        requestedAt: "2026-09-01T09:00:00Z",
        reviewedBy: "demo-teacher",
        reviewedAt: "2026-09-01T10:00:00Z",
      },
      {
        id: "req-2",
        parentId: "parent-2",
        parentName: "Ерлан Серікұлы",
        parentEmail: "erlan@mail.kz",
        studentId: "demo-student",
        studentName: "Әлихан Сейітов",
        classId: "cls-8a",
        className: "8А",
        status: "PENDING",
        requestedAt: "2026-10-01T12:00:00Z",
      },
    ],
    notifications: [],
  };
}

const state: OperationsGlobalState = globalStore[globalKey] ?? (globalStore[globalKey] = initState());

/* =========================================================================
   1. School Configuration API
   ========================================================================= */

export function getSchoolConfig(): SchoolConfig {
  return state.schoolConfig;
}

export function updateSchoolConfig(input: Partial<Omit<SchoolConfig, "id">>): SchoolConfig {
  state.schoolConfig = {
    ...state.schoolConfig,
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return state.schoolConfig;
}

/* =========================================================================
   2. Academic Years & Terms API
   ========================================================================= */

export function getAcademicYears(): AcademicYearItem[] {
  return state.academicYears;
}

export function createAcademicYear(input: {
  name: string;
  startDate: string;
  endDate: string;
  isActive?: boolean;
}): AcademicYearItem {
  if (input.isActive) {
    for (const ay of state.academicYears) {
      ay.isActive = false;
    }
  }
  const item: AcademicYearItem = {
    id: `ay-${Date.now()}`,
    name: input.name,
    startDate: input.startDate,
    endDate: input.endDate,
    isActive: Boolean(input.isActive),
  };
  state.academicYears.unshift(item);
  return item;
}

export function setActiveAcademicYear(id: string): boolean {
  let found = false;
  for (const ay of state.academicYears) {
    if (ay.id === id) {
      ay.isActive = true;
      found = true;
    } else {
      ay.isActive = false;
    }
  }
  return found;
}

export function getTerms(academicYearId?: string): TermItem[] {
  if (academicYearId) {
    return state.terms.filter((t) => t.academicYearId === academicYearId);
  }
  return state.terms;
}

export function createTerm(input: {
  academicYearId: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive?: boolean;
}): TermItem {
  if (input.isActive) {
    for (const t of state.terms) {
      if (t.academicYearId === input.academicYearId) {
        t.isActive = false;
      }
    }
  }
  const term: TermItem = {
    id: `term-${Date.now()}`,
    academicYearId: input.academicYearId,
    name: input.name,
    startDate: input.startDate,
    endDate: input.endDate,
    isActive: Boolean(input.isActive),
  };
  state.terms.push(term);
  return term;
}

export function setActiveTerm(id: string): boolean {
  const target = state.terms.find((t) => t.id === id);
  if (!target) return false;
  for (const t of state.terms) {
    if (t.academicYearId === target.academicYearId) {
      t.isActive = t.id === id;
    }
  }
  return true;
}

/* =========================================================================
   3. Classes API
   ========================================================================= */

export function getSchoolClasses(): SchoolClassItem[] {
  return state.classes;
}

export function createSchoolClass(input: {
  name: string;
  gradeLevel: number;
  academicYear?: string;
}): SchoolClassItem {
  const activeYear = state.academicYears.find((y) => y.isActive)?.name ?? "2026–2027";
  const sanitizedName = input.name.trim().toUpperCase();
  const joinCode = `CLASS-${sanitizedName}`;

  const existing = state.classes.find((c) => c.name === sanitizedName && c.academicYear === (input.academicYear ?? activeYear));
  if (existing) {
    return existing;
  }

  const newClass: SchoolClassItem = {
    id: `cls-${Date.now()}`,
    name: sanitizedName,
    gradeLevel: input.gradeLevel,
    academicYear: input.academicYear ?? activeYear,
    joinCode,
    classTeacherId: null,
    classTeacherName: null,
    studentCount: 0,
    status: "ACTIVE",
  };
  state.classes.unshift(newClass);
  return newClass;
}

export function getClassByJoinCode(code: string): SchoolClassItem | null {
  const norm = code.trim().toUpperCase();
  return state.classes.find((c) => c.joinCode === norm && c.status === "ACTIVE") ?? null;
}

/* =========================================================================
   4. Subjects API
   ========================================================================= */

export function getSchoolSubjects(): SubjectItem[] {
  return state.subjects;
}

export function createSchoolSubject(input: { name: string; code: string }): SubjectItem {
  const code = input.code.trim().toUpperCase();
  const existing = state.subjects.find((s) => s.code === code);
  if (existing) return existing;

  const item: SubjectItem = {
    id: `sub-${Date.now()}`,
    name: input.name.trim(),
    code,
    status: "ACTIVE",
  };
  state.subjects.unshift(item);
  return item;
}

/* =========================================================================
   5. Rooms API
   ========================================================================= */

export function getSchoolRooms(): RoomItem[] {
  return state.rooms;
}

export function createSchoolRoom(input: {
  roomNumber: string;
  floor: number;
  roomType: RoomItem["roomType"];
  capacity: number;
}): RoomItem {
  const existing = state.rooms.find((r) => r.roomNumber === input.roomNumber.trim());
  if (existing) return existing;

  const room: RoomItem = {
    id: `rm-${Date.now()}`,
    roomNumber: input.roomNumber.trim(),
    floor: input.floor,
    roomType: input.roomType,
    capacity: input.capacity,
  };
  state.rooms.unshift(room);
  return room;
}

/* =========================================================================
   6. Teacher Management API
   ========================================================================= */

export function getSchoolTeachers(): TeacherItem[] {
  return state.teachers;
}

export function getTeacherById(userId: string): TeacherItem | null {
  return state.teachers.find((t) => t.userId === userId || t.id === userId) ?? null;
}

export function updateTeacherStatus(
  teacherId: string,
  status: "REGISTER" | "PENDING" | "APPROVED" | "ACTIVE"
): TeacherItem | null {
  const teacher = getTeacherById(teacherId);
  if (!teacher) return null;
  teacher.status = status;
  return teacher;
}

export function assignTeacherSubject(teacherId: string, subjectName: string): TeacherItem | null {
  const teacher = getTeacherById(teacherId);
  if (!teacher) return null;
  if (!teacher.subjects.includes(subjectName)) {
    teacher.subjects.push(subjectName);
  }
  return teacher;
}

export function assignTeacherClass(teacherId: string, className: string): TeacherItem | null {
  const teacher = getTeacherById(teacherId);
  if (!teacher) return null;
  const upper = className.trim().toUpperCase();
  if (!teacher.classes.includes(upper)) {
    teacher.classes.push(upper);
  }
  return teacher;
}

export function assignClassTeacher(teacherId: string, classId: string): { teacher: TeacherItem; schoolClass: SchoolClassItem } | null {
  const teacher = getTeacherById(teacherId);
  const schoolClass = state.classes.find((c) => c.id === classId || c.name === classId);
  if (!teacher || !schoolClass) return null;

  // Clear previous assignments for this class
  for (const t of state.teachers) {
    if (t.classTeacherOfClassId === schoolClass.id) {
      t.classTeacherOfClassId = null;
      t.classTeacherOfClassName = null;
    }
  }

  teacher.classTeacherOfClassId = schoolClass.id;
  teacher.classTeacherOfClassName = schoolClass.name;
  schoolClass.classTeacherId = teacher.userId;
  schoolClass.classTeacherName = `${teacher.firstName} ${teacher.lastName}`;

  // Make sure class is in teacher's classes list
  if (!teacher.classes.includes(schoolClass.name)) {
    teacher.classes.push(schoolClass.name);
  }

  dispatchNotification(
    teacher.userId,
    "personal",
    "Сынып жетекшісі лауазымы",
    `Сіз ресми түрде ${schoolClass.name} сыныбының сынып жетекшісі болып тағайындалдыңыз.`,
    { classId: schoolClass.id }
  );

  return { teacher, schoolClass };
}

/* =========================================================================
   7. Student Join Class API
   ========================================================================= */

export function joinClassWithCode(
  studentId: string,
  studentName: string,
  code: string
): { success: boolean; message: string; className?: string } {
  const schoolClass = getClassByJoinCode(code);
  if (!schoolClass) {
    return { success: false, message: "Сынып коды табылмады немесе жарамсыз." };
  }

  const alreadyJoined = state.classMemberships.some(
    (m) => m.classId === schoolClass.id && m.studentId === studentId
  );
  if (alreadyJoined) {
    return { success: true, message: `Сіз ${schoolClass.name} сыныбына бұрын қосылғансыз.`, className: schoolClass.name };
  }

  state.classMemberships.push({
    classId: schoolClass.id,
    studentId,
    studentName,
    joinedAt: new Date().toISOString(),
  });
  schoolClass.studentCount += 1;
  if (studentId === "demo-student" || studentId === "erasyl-tursynov") {
    DEMO_STUDENT_PROFILE.className = schoolClass.name;
  }

  // Notify class teacher if assigned
  if (schoolClass.classTeacherId) {
    dispatchNotification(
      schoolClass.classTeacherId,
      "school",
      "Жаңа оқушы сыныпқа қосылды",
      `${studentName} оқушысы ${schoolClass.name} сыныбына қосылды.`,
      { studentId, classId: schoolClass.id }
    );
  }

  return { success: true, message: `Сіз ${schoolClass.name} сыныбына сәтті тіркелдіңіз!`, className: schoolClass.name };
}

export function getStudentsInClass(classNameOrId: string) {
  const schoolClass = state.classes.find((c) => c.id === classNameOrId || c.name === classNameOrId);
  if (!schoolClass) return [];
  return state.classMemberships.filter((m) => m.classId === schoolClass.id);
}

/* =========================================================================
   8. Parent Link Requests & Approval API
   ========================================================================= */

export function getParentLinkRequests(filter?: {
  classId?: string;
  parentId?: string;
  status?: string;
}): ParentLinkRequestItem[] {
  let list = state.parentLinkRequests;
  if (filter?.classId) list = list.filter((r) => r.classId === filter.classId);
  if (filter?.parentId) list = list.filter((r) => r.parentId === filter.parentId);
  if (filter?.status) list = list.filter((r) => r.status === filter.status);
  return list;
}

export function submitParentLinkRequest(input: {
  parentId: string;
  parentName: string;
  parentEmail: string;
  studentIdentifier: string; // studentId or studentName or join code
}): { success: boolean; message: string; request?: ParentLinkRequestItem } {
  // Find student in memberships
  const target = input.studentIdentifier.trim().toLowerCase();
  const member = state.classMemberships.find(
    (m) =>
      m.studentId.toLowerCase() === target ||
      m.studentName.toLowerCase().includes(target)
  );

  if (!member) {
    return { success: false, message: "Оқушы табылмады немесе мектеп сыныбына тіркелмеген." };
  }

  const schoolClass = state.classes.find((c) => c.id === member.classId);
  const className = schoolClass?.name ?? "Тағайындалмаған";

  const existing = state.parentLinkRequests.find(
    (r) => r.parentId === input.parentId && r.studentId === member.studentId && r.status === "PENDING"
  );
  if (existing) {
    return { success: true, message: "Бұл оқушыға байланыс сұранысы бұрын жіберілген, растауды күтіңіз.", request: existing };
  }

  const req: ParentLinkRequestItem = {
    id: `req-${Date.now()}`,
    parentId: input.parentId,
    parentName: input.parentName,
    parentEmail: input.parentEmail,
    studentId: member.studentId,
    studentName: member.studentName,
    classId: member.classId,
    className,
    status: "PENDING",
    requestedAt: new Date().toISOString(),
  };
  state.parentLinkRequests.unshift(req);

  // Notify class teacher and admin
  if (schoolClass?.classTeacherId) {
    dispatchNotification(
      schoolClass.classTeacherId,
      "school",
      "Ата-ана байланысы сұранысы",
      `${input.parentName} ата-анасы ${member.studentName} оқушысына байланыс рұқсатын сұрады.`,
      { requestId: req.id }
    );
  }

  return { success: true, message: "Бала байланысын растау сұранысы сынып жетекшісіне жіберілді.", request: req };
}

export function reviewParentLinkRequest(
  requestId: string,
  reviewerId: string,
  decision: "APPROVED" | "REJECTED"
): { success: boolean; message: string; request?: ParentLinkRequestItem } {
  const req = state.parentLinkRequests.find((r) => r.id === requestId);
  if (!req) {
    return { success: false, message: "Сұраныс табылмады." };
  }

  req.status = decision;
  req.reviewedBy = reviewerId;
  req.reviewedAt = new Date().toISOString();

  // Notify parent of decision
  dispatchNotification(
    req.parentId,
    "personal",
    decision === "APPROVED" ? "Бала байланысы мақұлданды" : "Бала байланысы қабылданбады",
    decision === "APPROVED"
      ? `${req.studentName} оқушысының оқу нәтижелерін бақылау мүмкіндігі ашылды.`
      : `${req.studentName} оқушысына сұралған байланыс сынып жетекшісімен қабылданбады.`,
    { studentId: req.studentId, decision }
  );

  return {
    success: true,
    message: decision === "APPROVED" ? "Сұраныс сәтті мақұлданды." : "Сұраныс қабылданбады.",
    request: req,
  };
}

/* =========================================================================
   9. Notifications Dispatcher
   ========================================================================= */

export function dispatchNotification(
  recipientId: string,
  category: "urgent" | "school" | "study" | "personal",
  title: string,
  body: string,
  metadata?: Record<string, unknown>
): Notification {
  void metadata;
  const item: Notification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    title,
    message: body,
    category,
    type: category,
    sourceType: "system",
    sourceId: recipientId,
    priority: category === "urgent" ? "critical" : "normal",
    createdAt: new Date().toISOString(),
    readAt: null,
    actionUrl: null,
    expiresAt: null,
  };
  state.notifications.unshift(item);
  return item;
}

export function getDispatchedNotifications(): Notification[] {
  return state.notifications;
}
