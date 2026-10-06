import type { UserRole } from "@/types/auth";
import type { AIAction, AIActionKey, AIIntent } from "@/types/ai";

// Actions are never derived from model output — only this fixed, typed registry can produce an href.
const registry: Partial<Record<UserRole, Partial<Record<AIActionKey, string>>>> = {
  STUDENT: {
    OPEN_SCHEDULE: "/app/student/schedule",
    OPEN_ASSIGNMENTS: "/app/student/assignments",
    OPEN_GRADES: "/app/student/grades",
    OPEN_ATTENDANCE: "/app/student/attendance",
    OPEN_PROGRESS: "/app/student/progress",
    OPEN_NOTIFICATIONS: "/app/student/notifications",
    OPEN_MAP: "/app/map",
  },
  TEACHER: {
    OPEN_SCHEDULE: "/app/teacher/lessons",
    OPEN_ASSIGNMENTS: "/app/teacher/assignments",
    OPEN_ATTENDANCE: "/app/teacher/attendance",
    OPEN_NOTIFICATIONS: "/app/teacher/notifications",
    OPEN_KNOWLEDGE_BASE: "/app/teacher/knowledge-base",
    OPEN_TEACHER_STUDIO: "/app/ai/studio",
    OPEN_MAP: "/app/map",
  },
  PARENT: {
    OPEN_SCHEDULE: "/app/parent/schedule",
    OPEN_ASSIGNMENTS: "/app/parent/assignments",
    OPEN_GRADES: "/app/parent/grades",
    OPEN_ATTENDANCE: "/app/parent/attendance",
    OPEN_NOTIFICATIONS: "/app/parent/notifications",
    OPEN_MAP: "/app/map",
  },
  DEPUTY: {
    OPEN_SCHEDULE: "/app/deputy/schedule",
    OPEN_NOTIFICATIONS: "/app/deputy/notifications",
    OPEN_EVENTS: "/app/deputy/events",
    OPEN_MAP: "/app/map",
  },
  DIRECTOR: {
    OPEN_SCHEDULE: "/app/director/schedule",
    OPEN_NOTIFICATIONS: "/app/director/notifications",
    OPEN_EVENTS: "/app/director/events",
    OPEN_KNOWLEDGE_BASE: "/app/director/knowledge-base",
    OPEN_MAP: "/app/map",
  },
};

const labels: Record<AIActionKey, string> = {
  OPEN_SCHEDULE: "Сабақ кестесін ашу",
  OPEN_ASSIGNMENTS: "Үй тапсырмасын ашу",
  OPEN_GRADES: "Бағаларымды ашу",
  OPEN_ATTENDANCE: "Қатысуды ашу",
  OPEN_PROGRESS: "Прогрессті ашу",
  OPEN_NOTIFICATIONS: "Хабарламаларды ашу",
  OPEN_KNOWLEDGE_BASE: "Білім қорын ашу",
  OPEN_TEACHER_STUDIO: "Teacher Studio ашу",
  OPEN_EVENTS: "Іс-шараларды ашу",
  OPEN_MAP: "Мектеп картасын ашу",
};

const intentActionKeys: Partial<Record<AIIntent, AIActionKey[]>> = {
  SCHEDULE_QUERY: ["OPEN_SCHEDULE"],
  HOMEWORK_QUERY: ["OPEN_ASSIGNMENTS"],
  GRADE_QUERY: ["OPEN_GRADES"],
  ATTENDANCE_QUERY: ["OPEN_ATTENDANCE"],
  PROGRESS_QUERY: ["OPEN_PROGRESS"],
  KNOWLEDGE_BASE_QUERY: ["OPEN_KNOWLEDGE_BASE"],
  SCHOOL_INFORMATION: ["OPEN_KNOWLEDGE_BASE"],
  TEACHER_STUDIO: ["OPEN_TEACHER_STUDIO"],
  EVENT_QUERY: ["OPEN_EVENTS"],
  MAP_QUERY: ["OPEN_MAP"],
};

export function buildActionsForIntent(intent: AIIntent, role: UserRole): AIAction[] {
  const keys = intentActionKeys[intent] ?? [];
  const roleRoutes = registry[role] ?? {};
  return keys.flatMap((key) => {
    const href = roleRoutes[key];
    return href ? [{ key, label: labels[key], href }] : [];
  });
}
