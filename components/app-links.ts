import { Bell, BookOpenCheck, CalendarDays, ChartNoAxesCombined, ClipboardCheck, Compass, Map, Medal, Sparkles } from "lucide-react";

export const appLinks = [
  ["Басты бет", "/app", Compass],
  ["AI көмекші", "/app/ai/assistant", Sparkles],
  ["Оқу көмекшісі", "/app/ai/tutor", BookOpenCheck],
  ["Сабақ кестесі", "/app/student/schedule", CalendarDays],
  ["Тапсырмалар", "/app/student/assignments", ClipboardCheck],
  ["Бағалар", "/app/student/grades", ChartNoAxesCombined],
  ["Прогресс", "/app/student/progress", ChartNoAxesCombined],
  ["Жетістіктер", "/app/student/achievements", Medal],
  ["Мектеп картасы", "/app/map", Map],
  ["Хабарламалар", "/app/student/notifications", Bell],
] as const;
