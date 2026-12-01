import type { Metadata } from "next";
import { getTeacherOverview } from "@/services/teachers/overview";
import { getStoredSubmissions } from "@/services/academic-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AcademicSubmission } from "@/types/academic";
import { TeacherActionForm } from "@/components/teacher/teacher-forms";
import { TeacherSubmissionsReview } from "@/components/teacher/teacher-submissions-review";

export const metadata: Metadata = { title: "Мұғалім тапсырмалары" };

export default async function TeacherAssignmentsPage() {
  const { data,source } = await getTeacherOverview();
  let submissions:AcademicSubmission[]=source==="demo"?getStoredSubmissions():[];
  const client=await createSupabaseServerClient();
  if(source==="supabase"&&client&&data.assignments.length){
    const {data:rows,error}=await client.from("submissions").select("id,assignment_id,student_id,content,submitted_at,status,score,feedback,graded_at").in("assignment_id",data.assignments.map(a=>a.id));
    if(error)throw new Error("Оқушы жұмыстары жүктелмеді.");
    submissions=(rows||[]).map(r=>({id:r.id,assignmentId:r.assignment_id,studentId:r.student_id,studentName:"Оқушы",content:r.content||"",submittedAt:r.submitted_at,status:r.status==="GRADED"?"reviewed":r.status==="LATE"?"late":"submitted",score:r.score,feedback:r.feedback,gradedAt:r.graded_at}));
  }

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
          <TeacherActionForm kind="assignment" subjects={data.profile.subjects} classes={data.classes.map(c=>c.name)} />
          {(!data.classes.length||!data.profile.subjects.length)&&<p>Әкімшілік пән мен сыныпты бекіткеннен кейін тапсырма бере аласыз.</p>}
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
