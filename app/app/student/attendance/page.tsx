import type { Metadata } from "next";
import { getStudentAttendance } from "@/services/students/attendance";
import { formatKzDate } from "@/utils/format-date";

export const metadata: Metadata = { title: "Қатысу" };

const statusLabels = { PRESENT: "Қатысты", EXCUSED: "Себепті босатылды", ABSENT: "Себепсіз қалды" } as const;

export default async function StudentAttendancePage() {
  const { records, source } = await getStudentAttendance();
  const present = records.filter((record) => record.status === "PRESENT").length;
  const excused = records.filter((record) => record.status === "EXCUSED").length;
  const absent = records.filter((record) => record.status === "ABSENT").length;
  const rate = records.length ? Math.round(((present + excused) / records.length) * 100) : 100;

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Қатысу</div>
      <div className="demo-heading"><div><h1>Қатысу</h1><p>Сабаққа қатысу тарихы мен жиынтығы.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      {records.length ? (
        <>
          <div className="feature-cards">
            <article className="feature-card"><h3>Қатысу пайызы</h3><p>{rate}%</p></article>
            <article className="feature-card"><h3>Себепті босатылды</h3><p>{excused} рет</p></article>
            <article className="feature-card"><h3>Себепсіз қалды</h3><p>{absent} рет</p></article>
          </div>
          <section className="demo-panel">
            <h2>Тарих</h2>
            {records.map((record) => (
              <div className="schedule-row" key={record.id}>
                <time>{formatKzDate(record.date)}</time>
                <i className={`attendance-dot status-${record.status.toLowerCase()}`} />
                <span><b>{record.subject}</b><small>{statusLabels[record.status]}</small></span>
                <small>{record.note ?? ""}</small>
              </div>
            ))}
          </section>
        </>
      ) : <p className="studio-empty">Қатысу деректері әлі жоқ.</p>}
    </>
  );
}
