import type { Metadata } from "next";
import { getParentChildOverview, getParentChildren } from "@/services/parents/overview";

export const metadata: Metadata = { title: "Баланың бағалары — MektepAI" };

export default async function ParentGradesPage() {
  const { children } = await getParentChildren();
  const child = children.find((c) => c.status === "APPROVED");
  const data = child ? await getParentChildOverview(child.student.userId) : { overview: null };

  return (
    <>
      <div className="demo-breadcrumb">Ата-ана / Бағалар журналы</div>
      <div className="demo-heading">
        <div>
          <h1>Бағалар журналы</h1>
          <p>{child ? `${child.student.firstName} ${child.student.lastName}${child.student.className ? ` · ${child.student.className} сыныбы` : ""}` : "Мақұлданған оқушы таңдалмаған"}</p>
        </div>
        <div className="demo-date">1-ТОҚСАН</div>
      </div>

      {data.overview ? (
        data.overview.grades.length > 0 ? (
          <section className="demo-panel">
            {data.overview.grades.map((grade) => (
              <div className="grade-row" key={grade.id}>
                <span className="pill">{grade.type}</span>
                <b>{grade.subject}</b>
                <span style={{ fontWeight: 700, color: "var(--accent, #0088cc)" }}>{grade.value}%</span>
                <small>{grade.feedback ?? "Мұғалім пікірі жоқ"}</small>
              </div>
            ))}
          </section>
        ) : (
          <p className="studio-empty">Әзірге бағалар енгізілмеген.</p>
        )
      ) : (
        <p className="studio-empty">Мақұлданған бала табылмады.</p>
      )}
    </>
  );
}
