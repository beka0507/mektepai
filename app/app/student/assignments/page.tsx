import type { Metadata } from "next";
import { getStudentAssignments } from "@/services/students/assignments";
import { AssignmentsList } from "@/components/student/assignments-list";

export const metadata: Metadata = { title: "Үй тапсырмасы" };

export default async function StudentAssignmentsPage() {
  const { assignments, source } = await getStudentAssignments();

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Үй тапсырмасы</div>
      <div className="demo-heading"><div><h1>Үй тапсырмасы</h1><p>Барлық тапсырмалар мен мерзімдер.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      {assignments.length ? <AssignmentsList assignments={assignments} /> : <p className="studio-empty">Әзірге тапсырма жоқ.</p>}
    </>
  );
}
