import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, LogOut, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebar } from "@/components/app-shell";
import { TeacherSidebar } from "@/components/teacher/teacher-shell";
import { ParentSidebar } from "@/components/parent/parent-shell";
import { AdminSidebar } from "@/components/admin/admin-shell";
import { getAuthState } from "@/lib/auth/server";
import { getLandingPath } from "@/lib/auth/landing";
import { canAccessPath, defaultRouteForRole } from "@/lib/auth/permissions";
import { getStudentProfile } from "@/services/students/profile";
import { getTeacherOverview } from "@/services/teachers/overview";
import { getParentProfile } from "@/services/parents/overview";
import { getAdminOverview } from "@/services/admin/overview";
import { getStoredEmergencyAlert } from "@/services/academic-store";
import { getSchoolName } from "@/services/schools/branding";

function TopbarActions() {
  return (
    <div className="demo-top-actions" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <ThemeToggle />
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          fontSize: "12px",
          color: "#4e6a71",
          textDecoration: "none",
          padding: "5px 11px",
          borderRadius: "6px",
          border: "1px solid #dce4e1",
          background: "#ffffff",
        }}
      >
        Басты бетке <ArrowRight size={12} />
      </Link>
      <form action="/api/auth/signout" method="POST">
        <button
          type="submit"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            fontSize: "12px",
            color: "#b91c1c",
            background: "#fff",
            border: "1px solid #fecaca",
            padding: "5px 11px",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          <LogOut size={12} /> Шығу
        </button>
      </form>
    </div>
  );
}

export default async function AppLayout({ children }: { children: ReactNode }) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.userId) redirect("/login");
    if (!auth.profile || await getLandingPath() === "/onboarding") redirect("/onboarding");
  }
  const [emergency, schoolName] = await Promise.all([getStoredEmergencyAlert(), getSchoolName()]);

  if (auth.configured && auth.profile && pathname && !canAccessPath(auth.profile.role, pathname)) {
    redirect(defaultRouteForRole(auth.profile.role));
  }

  const emergencyBanner = emergency.active ? (
    <aside
      role="alert"
      style={{
        background: "#b71c1c",
        color: "#ffffff",
        padding: "0.75rem 1.5rem",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        fontWeight: 700,
        fontSize: "0.95rem",
        boxShadow: "0 2px 8px rgba(183, 28, 28, 0.4)",
      }}
    >
      <AlertTriangle size={20} color="#ffeb3b" />
      <div>
        <span>ТӨТЕНШЕ ЖАҒДАЙ: {emergency.title} — {emergency.message}</span>
        <span style={{ marginLeft: "1rem", fontSize: "0.85rem", fontWeight: 400, opacity: 0.9 }}>
          Орны: {emergency.location} · Нұсқаулық: {emergency.instruction}
        </span>
      </div>
    </aside>
  ) : null;

  const isTeacher =
    pathname === "/app/teacher" ||
    pathname.startsWith("/app/teacher/") ||
    (pathname.startsWith("/app/ai/studio") && (!auth.profile || auth.profile.role === "TEACHER"));
  if (isTeacher) {
    const { data } = await getTeacherOverview();
    return (
      <main className="demo-page">
        <header className="demo-topbar">
          <Link className="brand" href="/">
            <span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span>
          </Link>
          <TopbarActions />
        </header>
        {emergencyBanner}
        <div className="demo-container">
          <TeacherSidebar name={`${data.profile.firstName} ${data.profile.lastName}`} schoolName={schoolName} />
          <section className="demo-main">{children}</section>
        </div>
      </main>
    );
  }

  if (pathname === "/app/parent" || pathname.startsWith("/app/parent/")) {
    const { profile } = await getParentProfile();
    return (
      <main className="demo-page">
        <header className="demo-topbar">
          <Link className="brand" href="/">
            <span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span>
          </Link>
          <TopbarActions />
        </header>
        {emergencyBanner}
        <div className="demo-container">
          <ParentSidebar name={`${profile.firstName} ${profile.lastName}`} schoolName={schoolName} />
          <section className="demo-main">{children}</section>
        </div>
      </main>
    );
  }

  const isDirector =
    pathname === "/app/director" ||
    pathname.startsWith("/app/director/") ||
    (pathname.startsWith("/app/ai/studio") && auth.profile?.role === "DIRECTOR");
  const isDeputy =
    pathname === "/app/deputy" ||
    pathname.startsWith("/app/deputy/") ||
    (pathname.startsWith("/app/ai/studio") && auth.profile?.role === "DEPUTY");
  if (isDirector || isDeputy) {
    const role = isDirector ? "DIRECTOR" : "DEPUTY";
    const { data } = await getAdminOverview(role);
    return (
      <main className="demo-page">
        <header className="demo-topbar">
          <Link className="brand" href="/">
            <span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span>
          </Link>
          <TopbarActions />
        </header>
        {emergencyBanner}
        <div className="demo-container">
          <AdminSidebar role={role} name={`${data.profile.firstName} ${data.profile.lastName}`} schoolName={schoolName} />
          <section className="demo-main">{children}</section>
        </div>
      </main>
    );
  }

  const { profile } = await getStudentProfile();
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <main className="demo-page">
      <header className="demo-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span>
        </Link>
        <TopbarActions />
      </header>
      {emergencyBanner}
      <div className="demo-container">
        <AppSidebar schoolName={schoolName || profile.schoolName} className={profile.className} fullName={fullName} />
        <section className="demo-main">{children}</section>
      </div>
    </main>
  );
}
