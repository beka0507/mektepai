import { DEMO_ASSIGNMENTS, DEMO_ATTENDANCE } from "@/lib/demo/student";
import type { StudentProfile } from "@/types/student";
import type { MyClassData, TeacherClass, TeacherLesson, TeacherMaterial, TeacherOverview, TeacherProfile } from "@/types/teacher";

export const DEMO_TEACHER_PROFILE: TeacherProfile = { userId: "demo-teacher", firstName: "Дана", lastName: "Қасымова", email: "dana.demo@mektepai.kz", phone: "+7 701 111 11 11", subjects: ["Информатика", "Робототехника"], isClassTeacher: true };
export const DEMO_TEACHER_CLASSES: TeacherClass[] = [
  { id: "class-8a", name: "8А", academicYear: "2026–2027", subject: "Информатика", room: "305", studentCount: 24, isClassTeacher: true },
  { id: "class-9a", name: "9А", academicYear: "2026–2027", subject: "Информатика", room: "305", studentCount: 22, isClassTeacher: false },
  { id: "class-10a", name: "10А", academicYear: "2026–2027", subject: "Робототехника", room: "307", studentCount: 18, isClassTeacher: false },
];
export const DEMO_TEACHER_LESSONS: TeacherLesson[] = [
  { id: "lesson-1", title: "Python: айнымалылар", subject: "Информатика", className: "8А", room: "305", startsAt: "2026-09-30T10:00:00+05:00", endsAt: "2026-09-30T10:45:00+05:00" },
  { id: "lesson-2", title: "Циклдер және шарттар", subject: "Информатика", className: "9А", room: "305", startsAt: "2026-09-30T12:00:00+05:00", endsAt: "2026-09-30T12:45:00+05:00" },
  { id: "lesson-3", title: "Робот сенсорлары", subject: "Робототехника", className: "10А", room: "307", startsAt: "2026-10-01T09:00:00+05:00", endsAt: "2026-10-01T09:45:00+05:00" },
];
export const DEMO_TEACHER_MATERIALS: TeacherMaterial[] = [
  { id: "mat-1", title: "Python негіздері", description: "Айнымалылар мен дерек типтері", subject: "Информатика", className: "8А", mimeType: "application/pdf" },
  { id: "mat-2", title: "Практикалық тапсырмалар", description: "Циклдер тақырыбына жаттығулар", subject: "Информатика", className: "9А", mimeType: "text/plain" },
];
const demoStudents: StudentProfile[] = [
  { userId: "student-1", firstName: "Ерасыл", lastName: "Тұрсынов", email: "erasyl.demo@mektepai.kz", phone: null, birthDate: "2012-03-14", schoolName: "MektepAI Demo School", className: "8А" },
  { userId: "student-2", firstName: "Айша", lastName: "Сәрсен", email: "aisha.demo@mektepai.kz", phone: null, birthDate: "2012-08-20", schoolName: "MektepAI Demo School", className: "8А" },
  { userId: "student-3", firstName: "Арман", lastName: "Ермек", email: "arman.demo@mektepai.kz", phone: null, birthDate: "2012-01-11", schoolName: "MektepAI Demo School", className: "8А" },
];
export const DEMO_MY_CLASS: MyClassData = { classInfo: DEMO_TEACHER_CLASSES[0], students: demoStudents, attendance: DEMO_ATTENDANCE };
export const DEMO_TEACHER_OVERVIEW: TeacherOverview = { profile: DEMO_TEACHER_PROFILE, classes: DEMO_TEACHER_CLASSES, lessons: DEMO_TEACHER_LESSONS, assignments: DEMO_ASSIGNMENTS, pendingSubmissions: 3, classAlerts: ["8А сыныбында 2 оқушының қатысуы төмендеді.", "Математика тапсырмаларының 3 жұмысы тексеруді күтуде."] };
