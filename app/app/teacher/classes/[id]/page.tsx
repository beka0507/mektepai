import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTeacherClasses } from "@/services/teachers/classes";
import { getStoredSubmissions, getStoredAssignments } from "@/services/academic-store";
import { TeacherSubmissionsReview } from "@/components/teacher/teacher-submissions-review";

export const metadata: Metadata = { title: "Сынып мәліметтері" };

export default async function TeacherClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { classes } = await getTeacherClasses();
  const item = classes.find((teacherClass) => teacherClass.id === id);
  if (!item) notFound();

  const allSubmissions = getStoredSubmissions();
  const assignments = getStoredAssignments().filter((a) => a.className === item.name);
  const assignIds = new Set(assignments.map((a) => a.id));
  const classSubmissions = allSubmissions.filter((s) => assignIds.has(s.assignmentId) || s.studentId === "demo-student");

  return (
    <>
      <div className="demo-breadcrumb">Мұғалім / Сыныптарым / {item.name}</div>
      <div className="demo-heading">
        <div>
          <h1>{item.name} сыныбы</h1>
          <p>{item.subject} · {item.room}-кабинет · {item.studentCount} оқушы.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <div className="feature-cards">
        <article className="feature-card">
          <h3>Оқушылар</h3>
          <p>{item.studentCount} оқушы</p>
        </article>
        <article className="feature-card">
          <h3>Тапсырмалар</h3>
          <p>{classSubmissions.filter((s) => s.status === "submitted").length} жұмыс тексеруді күтуде</p>
        </article>
        <article className="feature-card">
          <h3>Қатысу</h3>
          <p>96% осы аптада</p>
        </article>
      </div>

      <section className="demo-panel">
        <h2>{item.name} сыныбының тапсырмаларын тексеру</h2>
        <TeacherSubmissionsReview initialSubmissions={classSubmissions} />
      </section>

      <section className="demo-panel">
        <h2>Рұқсат шегі (RLS)</h2>
        <p className="panel-caption">
          Teacher тек өзіне бекітілген сынып пен пән нәтижелерін көреді. Басқа мұғалімдердің жеке деректері оқшауланады.
        </p>
      </section>
    </>
  );
}
