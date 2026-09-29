import { computeStreak, computeSubjectProgress } from "@/lib/students/compute-progress";
import type { Achievement, Assignment, AttendanceRecord, ScheduleLesson, StudentProfile, SubjectGrade } from "@/types/student";

export const DEMO_STUDENT_PROFILE: StudentProfile = {
  userId: "demo-student",
  firstName: "Ерасыл",
  lastName: "Тұрсынов",
  email: "erasyl.demo@mektepai.kz",
  phone: "+7 700 000 00 00",
  birthDate: "2012-03-14",
  schoolName: "MektepAI Demo School",
  className: "8А",
};

export const DEMO_SCHEDULE: ScheduleLesson[] = [
  { id: "mon-1", dayOfWeek: 1, startsAt: "08:00", endsAt: "08:45", subject: "Математика", teacher: "Ә. Нұрланова", room: "204" },
  { id: "mon-2", dayOfWeek: 1, startsAt: "09:00", endsAt: "09:45", subject: "Физика", teacher: "Б. Сейітов", room: "108" },
  { id: "mon-3", dayOfWeek: 1, startsAt: "10:00", endsAt: "10:45", subject: "Информатика", teacher: "Д. Қасымова", room: "305" },
  { id: "mon-4", dayOfWeek: 1, startsAt: "11:00", endsAt: "11:45", subject: "Қазақ тілі", teacher: "А. Омарова", room: "212" },
  { id: "tue-1", dayOfWeek: 2, startsAt: "08:00", endsAt: "08:45", subject: "Ағылшын тілі", teacher: "С. Жаксыбекова", room: "110" },
  { id: "tue-2", dayOfWeek: 2, startsAt: "09:00", endsAt: "09:45", subject: "Тарих", teacher: "Н. Ахметов", room: "201" },
  { id: "tue-3", dayOfWeek: 2, startsAt: "10:00", endsAt: "10:45", subject: "Математика", teacher: "Ә. Нұрланова", room: "204" },
  { id: "wed-1", dayOfWeek: 3, startsAt: "08:00", endsAt: "08:45", subject: "Физика", teacher: "Б. Сейітов", room: "108" },
  { id: "wed-2", dayOfWeek: 3, startsAt: "09:00", endsAt: "09:45", subject: "Информатика", teacher: "Д. Қасымова", room: "305" },
  { id: "wed-3", dayOfWeek: 3, startsAt: "10:00", endsAt: "10:45", subject: "Қазақ тілі", teacher: "А. Омарова", room: "212" },
  { id: "thu-1", dayOfWeek: 4, startsAt: "08:00", endsAt: "08:45", subject: "Математика", teacher: "Ә. Нұрланова", room: "204" },
  { id: "thu-2", dayOfWeek: 4, startsAt: "09:00", endsAt: "09:45", subject: "Физика", teacher: "Б. Сейітов", room: "108" },
  { id: "thu-3", dayOfWeek: 4, startsAt: "10:00", endsAt: "10:45", subject: "Информатика", teacher: "Д. Қасымова", room: "305" },
  { id: "thu-4", dayOfWeek: 4, startsAt: "11:00", endsAt: "11:45", subject: "Ағылшын тілі", teacher: "С. Жаксыбекова", room: "110" },
  { id: "fri-1", dayOfWeek: 5, startsAt: "08:00", endsAt: "08:45", subject: "Тарих", teacher: "Н. Ахметов", room: "201" },
  { id: "fri-2", dayOfWeek: 5, startsAt: "09:00", endsAt: "09:45", subject: "Қазақ тілі", teacher: "А. Омарова", room: "212" },
];

export const DEMO_ASSIGNMENTS: Assignment[] = [
  { id: "a-math-1", subject: "Математика", title: "42-бет, № 6–8 есеп", description: "Оқулықтың 42-бетіндегі 6, 7, 8-есептерді дәптерге толық шығарып жаз.", dueAt: "2026-09-26T18:00:00+05:00", status: "PENDING", grade: null },
  { id: "a-phys-1", subject: "Физика", title: "Механикалық қозғалысқа есептер", description: "Жылдамдық пен жол арасындағы 3 есепті шығар, формулаларды көрсет.", dueAt: "2026-09-29T18:00:00+05:00", status: "PENDING", grade: null },
  { id: "a-inf-1", subject: "Информатика", title: "Python: айнымалылар практикумы", description: "5 шағын бағдарлама жаз: айнымалы жариялау, мәнін шығару, типін анықтау.", dueAt: "2026-09-22T18:00:00+05:00", status: "GRADED", grade: 92 },
  { id: "a-kaz-1", subject: "Қазақ тілі", title: "Шығарма: «Менің мектебім»", description: "150–200 сөзден тұратын шығарма жаз.", dueAt: "2026-09-18T18:00:00+05:00", status: "OVERDUE", grade: null },
  { id: "a-eng-1", subject: "Ағылшын тілі", title: "Present Simple жаттығулары", description: "Workbook 12-бет, 1–5 жаттығулар.", dueAt: "2026-09-20T18:00:00+05:00", status: "SUBMITTED", grade: null },
];

export const DEMO_GRADES: SubjectGrade[] = [
  { id: "g-1", subject: "Математика", type: "BJB", value: 85, feedback: "Есептеу қадамдарын анығырақ көрсет.", createdAt: "2026-09-10T09:00:00+05:00" },
  { id: "g-2", subject: "Математика", type: "REGULAR", value: 90, feedback: null, createdAt: "2026-09-17T09:00:00+05:00" },
  { id: "g-3", subject: "Физика", type: "TJB", value: 74, feedback: "Формулаларды дұрыс қолдандың, бірақ бірліктерді тексер.", createdAt: "2026-09-12T09:00:00+05:00" },
  { id: "g-4", subject: "Информатика", type: "REGULAR", value: 95, feedback: "Өте жақсы құрылымдалған код.", createdAt: "2026-09-15T09:00:00+05:00" },
  { id: "g-5", subject: "Қазақ тілі", type: "BJB", value: 68, feedback: "Идеяны дамыту керек, грамматика жақсы.", createdAt: "2026-09-11T09:00:00+05:00" },
  { id: "g-6", subject: "Ағылшын тілі", type: "REGULAR", value: 88, feedback: null, createdAt: "2026-09-16T09:00:00+05:00" },
];

export const DEMO_ATTENDANCE: AttendanceRecord[] = [
  { id: "att-1", date: "2026-09-21", subject: "Математика", status: "PRESENT", note: null },
  { id: "att-2", date: "2026-09-21", subject: "Физика", status: "PRESENT", note: null },
  { id: "att-3", date: "2026-09-22", subject: "Информатика", status: "PRESENT", note: null },
  { id: "att-4", date: "2026-09-22", subject: "Қазақ тілі", status: "EXCUSED", note: "Дәрігерге барды." },
  { id: "att-5", date: "2026-09-23", subject: "Ағылшын тілі", status: "PRESENT", note: null },
  { id: "att-6", date: "2026-09-24", subject: "Тарих", status: "ABSENT", note: "Себепсіз." },
  { id: "att-7", date: "2026-09-25", subject: "Математика", status: "PRESENT", note: null },
];

export const DEMO_ACHIEVEMENTS: Achievement[] = [
  { id: "ach-1", title: "Мектеп зерттеушісі", description: "School Quest тапсырмаларының барлығын орындады.", icon: "compass", earnedAt: "2026-09-05T10:00:00+05:00" },
  { id: "ach-2", title: "Информатика жұлдызы", description: "Python практикумын 90%+ нәтижемен тапсырды.", icon: "sparkles", earnedAt: "2026-09-15T10:00:00+05:00" },
  { id: "ach-3", title: "5 күндік серия", description: "5 күн қатарынан сабаққа қатысты.", icon: "flame", earnedAt: "2026-09-25T10:00:00+05:00" },
];

export const DEMO_PROGRESS = computeSubjectProgress(DEMO_GRADES, DEMO_ASSIGNMENTS, DEMO_ATTENDANCE);
export const DEMO_STREAK = computeStreak(DEMO_ATTENDANCE);
