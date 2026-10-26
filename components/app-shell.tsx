"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpenCheck,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  Compass,
  Map,
  Medal,
  Sparkles,
  Users,
} from "lucide-react";

export const links = [
  ["Басты бет", "/app/student", Compass],
  ["AI көмекші", "/app/ai/assistant", Sparkles],
  ["Оқу көмекшісі", "/app/ai/tutor", BookOpenCheck],
  ["Сабақ кестесі", "/app/student/schedule", CalendarDays],
  ["Тапсырмалар", "/app/student/assignments", ClipboardCheck],
  ["Бағалар", "/app/student/grades", ChartNoAxesCombined],
  ["Прогресс", "/app/student/progress", ChartNoAxesCombined],
  ["Жетістіктер", "/app/student/achievements", Medal],
  ["Мектеп өмірі", "/app/student/community", Users],
  ["Мектеп картасы", "/app/map", Map],
  ["Хабарламалар", "/app/student/notifications", Bell],
] as const;

export function AppSidebar({ schoolName, className, fullName }: { schoolName: string; className: string | null; fullName: string }) {
  const pathname = usePathname();
  const initial = schoolName.trim().charAt(0) || "M";

  return (
    <aside className="demo-sidebar">
      <div className="demo-school">
        <span className="school-avatar">{initial}</span>
        <span><b>{schoolName}</b><small>{className ? `${className} сыныбы` : "Сынып тағайындалмаған"}</small></span>
      </div>
      <div className="role-caption">ОҚУШЫ КЕҢІСТІГІ</div>
      <nav className="demo-nav">
        {links.map(([label, path, Icon]) => <Link key={path} href={path} aria-current={pathname === path ? "page" : undefined}><Icon />{label}</Link>)}
      </nav>
      <Link className="demo-user" href="/app/student/profile">
        <span className="user-avatar">{fullName.trim().charAt(0) || "?"}</span>
        <span><b>{fullName}</b><small>Профильді көру</small></span>
      </Link>
    </aside>
  );
}
