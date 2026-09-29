import type { Metadata } from "next";
import { getStudentGrades } from "@/services/students/grades";
import { computeSubjectProgress, percentToBaha } from "@/lib/students/compute-progress";
import { formatKzDate } from "@/utils/format-date";

export const metadata: Metadata = { title: "Бағалар" };

const typeLabels = { BJB: "БЖБ", TJB: "ТЖБ", REGULAR: "Ағымдағы" } as const;

export default async function StudentGradesPage() {
  const { grades, source } = await getStudentGrades();
  const subjectAverages = computeSubjectProgress(grades, [], []);

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Бағалар</div>
      <div className="demo-heading"><div><h1>Бағалар</h1><p>Пән бойынша бағалар мен тоқсандық орташа көрсеткіш.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      {grades.length ? (
        <>
          <div className="feature-cards">
            {subjectAverages.map((subject) => (
              <article className="feature-card" key={subject.subject}>
                <h3>{subject.subject}</h3>
                <p>Орташа: {subject.averageGrade}% · Баға: {percentToBaha(subject.averageGrade)}</p>
              </article>
            ))}
          </div>
          <section className="demo-panel">
            <h2>Соңғы бағалар</h2>
            <p className="panel-caption">БЖБ/ТЖБ және ағымдағы бағалар, мұғалім кері байланысымен</p>
            {grades.map((grade) => (
              <div className="grade-row" key={grade.id}>
                <span className="pill">{typeLabels[grade.type]}</span>
                <b>{grade.subject}</b>
                <span>{grade.value}%</span>
                <small>{formatKzDate(grade.createdAt)}</small>
                {grade.feedback && <p className="grade-feedback">{grade.feedback}</p>}
              </div>
            ))}
          </section>
        </>
      ) : <p className="studio-empty">Әзірге баға қойылмаған.</p>}
    </>
  );
}
