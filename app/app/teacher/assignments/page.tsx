import type { Metadata } from "next";
import { getTeacherOverview } from "@/services/teachers/overview";
import { getStoredSubmissions } from "@/services/academic-store";
import { TeacherActionForm } from "@/components/teacher/teacher-forms";
import { TeacherSubmissionsReview } from "@/components/teacher/teacher-submissions-review";

export const metadata: Metadata = { title: "Мұғалім тапсырмалары" };

export default async function TeacherAssignmentsPage() {
  const { data } = await getTeacherOverview();
  const submissions = getStoredSubmissions();

  return (
    <>
      <div className="demo-breadcrumb">Мұғалім / Тапсырмалар</div>
      <div className="demo-heading">
        <div>
          <h1>Тапсырмалар және тексеру</h1>
          <p>Тапсырма жасаңыз, deadline қойыңыз және оқушылардың жауаптарын тексеріп бағалаңыз.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>

      <div className="teacher-layout">
        <section className="demo-panel">
          <h2>Жаңа тапсырма жасау</h2>
          <TeacherActionForm kind="assignment" />
        </section>

        <section className="demo-panel">
          <h2>Менің тапсырмаларым ({data.assignments.length})</h2>
          {data.assignments.length ? (
            data.assignments.map((assignment) => (
              <div className="assignment-row" key={assignment.id}>
                <span>
                  <b>{assignment.title}</b>
                  <small>{assignment.subject} · {assignment.status}</small>
                </span>
                <span className="pill">{assignment.grade ? `${assignment.grade}%` : "Белсенді"}</span>
              </div>
            ))
          ) : (
            <p className="studio-empty" style={{ minHeight: "120px" }}>Әзірге жасалған тапсырма жоқ.</p>
          )}
        </section>
      </div>

      <section className="demo-panel" style={{ marginTop: "1.5rem" }}>
        <h2>Оқушылардың жұмыстарын бағалау және кері байланыс</h2>
        <p className="panel-caption">
          Оқушылар жіберген тапсырмаларды қарап, 0–100 аралығында балл қойып, формативті кері байланыс жазыңыз.
        </p>
        <TeacherSubmissionsReview initialSubmissions={submissions} />
      </section>
    </>
  );
}
