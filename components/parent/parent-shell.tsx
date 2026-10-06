"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpenCheck, CalendarDays, ClipboardCheck, FileText, LayoutDashboard, MessageSquare, UsersRound } from "lucide-react";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";

const parentLinks = [["Басты бет", "/app/parent", LayoutDashboard], ["Балаларым", "/app/parent/children", UsersRound], ["Кесте", "/app/parent/schedule", CalendarDays], ["Бағалар", "/app/parent/grades", BookOpenCheck], ["Тапсырмалар", "/app/parent/assignments", ClipboardCheck], ["Қатысу", "/app/parent/attendance", FileText], ["Хабарламалар", "/app/parent/notifications", Bell], ["Хабарласу", "/app/parent/messages", MessageSquare]] as const;
export function ParentSidebar({ name, schoolName = DEFAULT_SCHOOL_NAME }: { name: string; schoolName?: string }) {
  const path = usePathname();
  const initial = schoolName.trim().charAt(0) || "M";
  return (
    <aside className="demo-sidebar">
      <div className="demo-school">
        <span className="school-avatar">{initial}</span>
        <span><b>{schoolName}</b><small>Ата-ана кеңістігі</small></span>
      </div>
      <div className="role-caption">АТА-АНА КЕҢІСТІГІ</div>
      <nav className="demo-nav">
        {parentLinks.map(([label, href, Icon]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            <Icon />{label}
          </Link>
        ))}
      </nav>
      <Link className="demo-user" href="/app/parent/profile">
        <span className="user-avatar">{name.charAt(0) || "А"}</span>
        <span><b>{name}</b><small>Профильді көру</small></span>
      </Link>
    </aside>
  );
}
