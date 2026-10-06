import type { Metadata } from "next";
import { getStoredAttendance } from "@/services/academic-store";
import { TeacherActionForm } from "@/components/teacher/teacher-forms";

export const metadata: Metadata = { title: "Мұғалім қатысуы" };

export default async function TeacherAttendancePage() {
  const records = getStoredAttendance();

  const statusLabel = {
    PRESENT: "Қатысты",
    ABSENT: "Себепсіз қалды",
    EXCUSED: "Себепті босатылды",
    LATE: "Кешікті",
  };

  return (
    <>
      <div className="demo-breadcrumb">Мұғалім / Қатысу</div>
      <div className="demo-heading">
        <div>
          <h1>Қатысуды белгілеу</h1>
          <p>Өз сыныбыңыз бен сабағыңыз бойынша қатысуды белгілеңіз. Ол оқушы мен ата-ана профилінде көрінеді.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <div className="teacher-layout">
        <section className="demo-panel">
          <h2>Жаңа қатысу жазбасы</h2>
          <TeacherActionForm kind="attendance" />
        </section>
        <section className="demo-panel">
          <h2>Соңғы белгілеулер ({records.length})</h2>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            {records.slice(0, 10).map((r) => (
              <div className="teacher-alert" key={r.id}>
                <b>{r.date} · {r.classId === "class-8a" ? "8А сыныбы" : r.classId}</b>
                <div>
                  Күйі: <span className="pill">{statusLabel[r.status] ?? r.status}</span>
                  {r.reason ? ` · Себебі: ${r.reason}` : ""}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
