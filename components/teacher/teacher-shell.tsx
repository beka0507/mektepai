"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpenCheck, CalendarDays, ClipboardCheck, FileText, Files, GraduationCap, LayoutDashboard, Sparkles, UsersRound } from "lucide-react";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";

const teacherLinks = [["Басты бет", "/app/teacher", LayoutDashboard], ["Сыныптарым", "/app/teacher/classes", UsersRound], ["Сабақтар", "/app/teacher/lessons", CalendarDays], ["Тапсырмалар", "/app/teacher/assignments", ClipboardCheck], ["Қатысу", "/app/teacher/attendance", GraduationCap], ["Материалдар", "/app/teacher/materials", FileText], ["Knowledge Base", "/app/teacher/knowledge-base", Files], ["Менің сыныбым", "/app/teacher/my-class", BookOpenCheck], ["Хабарламалар", "/app/teacher/notifications", Bell], ["Teacher Studio", "/app/ai/studio", Sparkles]] as const;

export function TeacherSidebar({ name, schoolName = DEFAULT_SCHOOL_NAME }: { name: string; schoolName?: string }) {
  const path = usePathname();
  const initial = schoolName.trim().charAt(0) || "M";
  return <aside className="demo-sidebar"><div className="demo-school"><span className="school-avatar">{initial}</span><span><b>{schoolName}</b><small>Мұғалім кеңістігі</small></span></div><div className="role-caption">МҰҒАЛІМ КЕҢІСТІГІ</div><nav className="demo-nav">{teacherLinks.map(([label, href, Icon]) => <Link href={href} key={href} aria-current={path === href ? "page" : undefined}><Icon />{label}</Link>)}</nav><Link className="demo-user" href="/app/teacher/profile"><span className="user-avatar">{name.charAt(0) || "М"}</span><span><b>{name}</b><small>Профильді көру</small></span></Link></aside>;
}
