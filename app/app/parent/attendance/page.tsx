import type { Metadata } from "next";
import { getParentChildOverview, getParentChildren } from "@/services/parents/overview";

export const metadata: Metadata = { title: "Баланың қатысуы — MektepAI" };

export default async function ParentAttendancePage() {
  const { children } = await getParentChildren();
  const child = children.find((c) => c.status === "APPROVED");
  const data = child ? await getParentChildOverview(child.student.userId) : { overview: null };

  const getStatusLabel = (status: string) => {
    switch (status.toUpperCase()) {
      case "PRESENT": return "Қатысты";
      case "ABSENT": return "Қатыспады";
      case "EXCUSED": return "Себепті";
      case "LATE": return "Кешікті";
      default: return status;
    }
  };

  return (
    <>
      <div className="demo-breadcrumb">Ата-ана / Сабаққа қатысу</div>
      <div className="demo-heading">
        <div>
          <h1>Сабаққа қатысу есебі</h1>
          <p>{child ? `${child.student.firstName} ${child.student.lastName}${child.student.className ? ` · ${child.student.className} сыныбы` : ""}` : "Мақұлданған оқушы таңдалмаған"}</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>

      {data.overview ? (
        data.overview.attendance.length > 0 ? (
          <section className="demo-panel">
            {data.overview.attendance.map((a) => (
              <div className="schedule-row" key={a.id}>
                <time>{a.date}</time>
                <i className={`attendance-dot status-${a.status.toLowerCase()}`} />
                <span>
                  <b>{a.subject}</b>
                  <small>{getStatusLabel(a.status)}</small>
                </span>
                <small>{a.note ?? "Ескертпе жоқ"}</small>
              </div>
            ))}
          </section>
        ) : (
          <p className="studio-empty">Әзірге қатысу деректері жоқ.</p>
        )
      ) : (
        <p className="studio-empty">Мақұлданған бала табылмады.</p>
      )}
    </>
  );
}
