import Link from "next/link";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { AppSidebar } from "@/components/app-shell";
import { TeacherSidebar } from "@/components/teacher/teacher-shell";
import { ParentSidebar } from "@/components/parent/parent-shell";
import { AdminSidebar } from "@/components/admin/admin-shell";
import { getStudentProfile } from "@/services/students/profile";
import { getTeacherOverview } from "@/services/teachers/overview";
import { getParentProfile } from "@/services/parents/overview";
import { getAdminOverview } from "@/services/admin/overview";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isTeacher = pathname === "/app/teacher" || pathname.startsWith("/app/teacher/");
  if (isTeacher) {
    const { data } = await getTeacherOverview();
    return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><div className="demo-top-actions">ДЕМО НҰСҚА <Link href="/">Сайтқа оралу <ArrowRight size={12} /></Link></div></header><div className="demo-container"><TeacherSidebar name={`${data.profile.firstName} ${data.profile.lastName}`} /><section className="demo-main">{children}</section></div></main>;
  }
  if (pathname === "/app/parent" || pathname.startsWith("/app/parent/")) {
    const { profile } = await getParentProfile();
    return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><div className="demo-top-actions">ДЕМО НҰСҚА <Link href="/">Сайтқа оралу <ArrowRight size={12} /></Link></div></header><div className="demo-container"><ParentSidebar name={`${profile.firstName} ${profile.lastName}`} /><section className="demo-main">{children}</section></div></main>;
  }
  const isDirector = pathname === "/app/director" || pathname.startsWith("/app/director/");
  const isDeputy = pathname === "/app/deputy" || pathname.startsWith("/app/deputy/");
  if (isDirector || isDeputy) {
    const role = isDirector ? "DIRECTOR" : "DEPUTY";
    const { data } = await getAdminOverview(role);
    return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><div className="demo-top-actions">ДЕМО НҰСҚА <Link href="/">Сайтқа оралу <ArrowRight size={12} /></Link></div></header><div className="demo-container"><AdminSidebar role={role} name={`${data.profile.firstName} ${data.profile.lastName}`} /><section className="demo-main">{children}</section></div></main>;
  }
  const { profile } = await getStudentProfile();
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <main className="demo-page">
      <header className="demo-topbar">
        <Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link>
        <div className="demo-top-actions">ДЕМО НҰСҚА <Link href="/">Сайтқа оралу <ArrowRight size={12} /></Link></div>
      </header>
      <div className="demo-container">
        <AppSidebar schoolName={profile.schoolName} className={profile.className} fullName={fullName} />
        <section className="demo-main">{children}</section>
      </div>
    </main>
  );
}
