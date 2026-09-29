import { DEMO_ACHIEVEMENTS, DEMO_ASSIGNMENTS, DEMO_ATTENDANCE, DEMO_GRADES, DEMO_PROGRESS, DEMO_SCHEDULE, DEMO_STUDENT_PROFILE } from "@/lib/demo/student";
import type { ParentChild, ParentChildOverview, ParentMessage, ParentNotification, ParentProfile } from "@/types/parent";

export const DEMO_PARENT_PROFILE: ParentProfile = { userId: "demo-parent", firstName: "Гүлнар", lastName: "Тұрсынова", email: "gulnar.demo@mektepai.kz", phone: "+7 702 222 22 22" };
export const DEMO_CHILDREN: ParentChild[] = [{ student: DEMO_STUDENT_PROFILE, status: "APPROVED", requestedAt: "2026-09-01T10:00:00+05:00" }];
export const DEMO_CHILD_OVERVIEW: ParentChildOverview = { schedule: DEMO_SCHEDULE, grades: DEMO_GRADES, assignments: DEMO_ASSIGNMENTS, attendance: DEMO_ATTENDANCE, progress: DEMO_PROGRESS, achievements: DEMO_ACHIEVEMENTS };
export const DEMO_PARENT_NOTIFICATIONS: ParentNotification[] = [
  { id: "pn-1", title: "Жаңа баға қойылды", description: "Информатикадан Ерасылдың бағасы: 95%.", category: "GRADE", read: false, createdAt: "2026-09-25T10:00:00+05:00" },
  { id: "pn-2", title: "Үй тапсырмасы", description: "Математика тапсырмасы жұмаға дейін орындалуы керек.", category: "HOMEWORK", read: false, createdAt: "2026-09-24T14:00:00+05:00" },
  { id: "pn-3", title: "Мектеп хабарламасы", description: "Ата-аналар жиналысы 30 қыркүйекте өтеді.", category: "SCHOOL", read: true, createdAt: "2026-09-22T09:00:00+05:00" },
];
export const DEMO_PARENT_MESSAGES: ParentMessage[] = [{ id: "pm-1", subject: "Информатикадағы прогресс", body: "Ерасыл практикалық тапсырмаларды жақсы орындап жүр.", sender: "Дана Қасымова · Информатика", createdAt: "2026-09-23T12:00:00+05:00" }];
