import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getStudentProgress } from "@/services/students/progress";

export const metadata: Metadata = { title: "Прогресс" };

export default async function StudentProgressPage() {
  const { subjects, streak, source } = await getStudentProgress();

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Прогресс</div>
      <div className="demo-heading"><div><h1>Оқу барысы</h1><p>Пән бойынша прогресс, орындалған тапсырмалар және қатысу.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      <div className="demo-panel">
        <h2>Оқу сериясы</h2>
        <p className="panel-caption">Қатарынан қатысқан күндер</p>
        <p className="streak-value">{streak} күн</p>
      </div>
      {subjects.length ? (
        <div className="progress-list">
          {subjects.map((subject) => (
            <section className="demo-panel" key={subject.subject}>
              <h2>{subject.subject}</h2>
              <div className="progress-track"><span style={{ width: `${Math.min(100, subject.averageGrade)}%` }} /></div>
              <div className="progress-caption">Орташа баға <b>{subject.averageGrade}%</b></div>
              <div className="progress-caption">Орындалған тапсырма <b>{subject.completedAssignments}/{subject.totalAssignments}</b></div>
              <div className="progress-caption">Қатысу <b>{subject.attendanceRate}%</b></div>
            </section>
          ))}
        </div>
      ) : <p className="studio-empty">Прогресс есептеу үшін дерек жеткіліксіз.</p>}
      <Link className="text-action" href="/app/student/achievements">Жетістіктерді көру <ArrowRight size={14} /></Link>
    </>
  );
}
