"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, BookOpenCheck, CalendarDays, FileClock, Files, LayoutDashboard, Settings, ShieldAlert, UsersRound } from "lucide-react";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";

const directorLinks=[["Басты бет","/app/director",LayoutDashboard],["Мектеп","/app/director/school",Settings],["Knowledge Base","/app/director/knowledge-base",Files],["Мұғалімдер","/app/director/teachers",UsersRound],["Оқушылар","/app/director/students",UsersRound],["Ата-аналар","/app/director/parents",UsersRound],["Сыныптар","/app/director/classes",BookOpenCheck],["Кесте","/app/director/schedule",CalendarDays],["Пәндер","/app/director/subjects",BookOpenCheck],["Кабинеттер","/app/director/rooms",BookOpenCheck],["Іс-шаралар","/app/director/events",CalendarDays],["Хабарландырулар","/app/director/announcements",Bell],["Хабарламалар","/app/director/notifications",Bell],["Emergency Mode","/app/director/emergency",ShieldAlert],["Аналитика","/app/director/analytics",BarChart3],["Audit / Security","/app/director/audit",FileClock],["Баптаулар","/app/director/settings",Settings]] as const;
const deputyLinks=[["Басты бет","/app/deputy",LayoutDashboard],["Мұғалімдер","/app/deputy/teachers",UsersRound],["Оқушылар","/app/deputy/students",UsersRound],["Сыныптар","/app/deputy/classes",BookOpenCheck],["Кесте","/app/deputy/schedule",CalendarDays],["Іс-шаралар","/app/deputy/events",CalendarDays],["Хабарландырулар","/app/deputy/announcements",Bell],["Хабарламалар","/app/deputy/notifications",Bell],["Қатысу","/app/deputy/attendance",BookOpenCheck],["Аналитика","/app/deputy/analytics",BarChart3]] as const;
export function AdminSidebar({ role, name, schoolName = DEFAULT_SCHOOL_NAME }: { role: "DIRECTOR" | "DEPUTY"; name: string; schoolName?: string }) {
  const path = usePathname();
  const links = role === "DIRECTOR" ? directorLinks : deputyLinks;
  const initial = schoolName.trim().charAt(0) || "M";
  const roleTitle = role === "DIRECTOR" ? "Мектеп директоры" : "Оқу ісінің орынбасары";
  return (
    <aside className="demo-sidebar">
      <div className="demo-school">
        <span className="school-avatar">{initial}</span>
        <span><b>{schoolName}</b><small>{roleTitle}</small></span>
      </div>
      <div className="role-caption">{role === "DIRECTOR" ? "ДИРЕКТОР" : "ОҚУ ІСІНІҢ ОРЫНБАСАРЫ"}</div>
      <nav className="demo-nav">
        <Link href="/onboarding"><UsersRound /> Мектеп және өтінімдер</Link>
        {links.map(([label, href, Icon]) => (
          <Link href={href} key={href} aria-current={path === href ? "page" : undefined}>
            <Icon />{label}
          </Link>
        ))}
      </nav>
      <div className="demo-user">
        <span className="user-avatar">{name.charAt(0) || "Ә"}</span>
        <span><b>{name}</b><small>{roleTitle}</small></span>
      </div>
    </aside>
  );
}


