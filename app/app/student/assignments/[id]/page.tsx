import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStudentAssignmentById } from "@/services/students/assignments";
import { SubmissionForm } from "@/components/student/submission-form";
import { formatKzDateTime } from "@/utils/format-date";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { assignment } = await getStudentAssignmentById(id);
  return { title: assignment?.title ?? "Тапсырма" };
}

export default async function AssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { assignment, source } = await getStudentAssignmentById(id);
  if (!assignment) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Үй тапсырмасы / {assignment.title}</div>
      <div className="demo-heading"><div><h1>{assignment.title}</h1><p>{assignment.subject}</p></div><div className="demo-date">{source === "demo" ? "2026–2027 ОҚУ ЖЫЛЫ" : "SUPABASE"}</div></div>
      <section className="demo-panel">
        <h2>Сипаттама</h2>
        <p className="panel-caption">{assignment.dueAt ? `Мерзімі: ${formatKzDateTime(assignment.dueAt)}` : "Мерзім белгіленбеген"}</p>
        <p>{assignment.description || "Сипаттама берілмеген."}</p>
        {assignment.grade != null && <div className="demo-note">Баға: {assignment.grade}%</div>}
      </section>
      <section className="demo-panel">
        <h2>Тапсыру</h2>
        <SubmissionForm assignmentId={assignment.id} configured={configured} alreadySubmitted={assignment.status === "SUBMITTED" || assignment.status === "GRADED"} />
      </section>
    </>
  );
}
