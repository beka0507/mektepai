import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { AppSidebar } from "@/components/app-shell";
import { getStudentProfile } from "@/services/students/profile";

export default async function AppLayout({ children }: { children: ReactNode }) {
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
