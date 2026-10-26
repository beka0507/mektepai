import type { Metadata } from "next";
import { getParentChildOverview, getParentChildren } from "@/services/parents/overview";

export const metadata: Metadata = { title: "Баланың тапсырмалары — MektepAI" };

export default async function ParentAssignmentsPage() {
  const { children } = await getParentChildren();
  const child = children.find((c) => c.status === "APPROVED");
  const data = child ? await getParentChildOverview(child.student.userId) : { overview: null };

  return (
    <>
      <div className="demo-breadcrumb">Ата-ана / Тапсырмалар</div>
      <div className="demo-heading">
        <div>
          <h1>Үй тапсырмалары</h1>
          <p>{child ? `${child.student.firstName} ${child.student.lastName}${child.student.className ? ` · ${child.student.className} сыныбы` : ""}` : "Мақұлданған оқушы таңдалмаған"}</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>

      {data.overview ? (
        data.overview.assignments.length > 0 ? (
          <section className="assignment-list">
            {data.overview.assignments.map((a) => (
              <article className="assignment-card" key={a.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className={`assignment-status status-${a.status.toLowerCase()}`}>
                    {a.status === "GRADED" ? "Бағаланды" : a.status === "SUBMITTED" ? "Жіберілді" : "Орындалуда"}
                  </span>
                  {a.grade != null && <span className="pill">{a.grade}%</span>}
                </div>
                <b>{a.title}</b>
                <small>{a.subject}{a.dueAt ? ` · Мерзімі: ${a.dueAt.slice(0, 10)}` : ""}</small>
              </article>
            ))}
          </section>
        ) : (
          <p className="studio-empty">Әзірге белсенді тапсырма жоқ.</p>
        )
      ) : (
        <p className="studio-empty">Мақұлданған бала табылмады.</p>
      )}
    </>
  );
}
