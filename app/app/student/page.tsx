import type { Metadata } from "next";
import { UserRound } from "lucide-react";
import { getStudentProfile } from "@/services/students/profile";
import { ProfileForm } from "@/components/student/profile-form";
import { JoinClassForm } from "@/components/student/join-class-form";

export const metadata: Metadata = { title: "Профиль" };

export default async function StudentProfilePage() {
  const { profile, source } = await getStudentProfile();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Профиль</div>
      <div className="demo-heading"><div><h1>Профиль</h1><p>Жеке ақпаратыңызды көріп, өзгертіңіз.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      {source === "demo" && <div className="demo-alert"><UserRound size={15} /> Демо профиль көрсетілуде. Supabase бапталмаған.</div>}
      <div className="demo-grid">
        <section className="demo-panel">
          <h2>Жеке ақпарат</h2>
          <p className="panel-caption">Email өзгертілмейді; растау үшін әкімшілікке хабарласыңыз.</p>
          <div className="profile-readonly"><span>Email</span><b>{profile.email || "—"}</b></div>
          <div className="profile-readonly"><span>Мектеп</span><b>{profile.schoolName || "—"}</b></div>
          <div className="profile-readonly"><span>Сынып</span><b>{profile.className ?? "Тағайындалмаған"}</b></div>
          <ProfileForm profile={profile} configured={configured} />
        </section>
        <section className="demo-panel">
          <h2>Сыныпқа қосылу</h2>
          <p className="panel-caption">Мұғалім немесе әкімшілік берген кодты енгізіңіз.</p>
          <JoinClassForm configured={configured} />
        </section>
      </div>
    </>
  );
}
