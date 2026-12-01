import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_TEACHER_OVERVIEW } from "@/lib/demo/teacher";
import { getTeacherSchedule } from "@/services/schedule";
import type { TeacherOverview } from "@/types/teacher";
import type { Assignment } from "@/types/student";
export async function getTeacherOverview():Promise<{source:"demo"|"supabase";data:TeacherOverview}>{
  const auth=await getAuthState();
  if(!auth.configured)return {source:"demo",data:DEMO_TEACHER_OVERVIEW};
  const p=auth.profile;
  if(!p||p.role!=="TEACHER")throw new Error("Рұқсат жоқ.");
  const db=await createSupabaseServerClient();if(!db)throw new Error("Дерекқор қолжетімсіз.");
  const [subjects,classes,assignments,schedule]=await Promise.all([
    db.from("teacher_subjects").select("subjects(name)").eq("teacher_id",p.userId),
    db.from("teacher_classes").select("classes(id,name,academic_year,class_teacher_id)").eq("teacher_id",p.userId),
    db.from("assignments").select("id,title,description,due_at,status,subjects(name)").eq("teacher_id",p.userId).eq("school_id",p.schoolId).order("created_at",{ascending:false}),
    getTeacherSchedule()
  ]);
  if(subjects.error||classes.error||assignments.error)throw new Error("Мұғалім деректерін оқу мүмкін болмады.");
  const names=((subjects.data||[]) as unknown as {subjects:{name:string}|null}[]).flatMap(s=>s.subjects?[s.subjects.name]:[]);
  const classRows=((classes.data||[]) as unknown as {classes:{id:string;name:string;academic_year:string;class_teacher_id:string|null}|null}[]).flatMap(c=>c.classes?[c.classes]:[]);
  const rows=(assignments.data||[]) as unknown as {id:string;title:string;description:string|null;due_at:string|null;status:string;subjects:{name:string}|null}[];
  const ids=rows.map(r=>r.id);
  const pending=ids.length?await db.from("submissions").select("id",{count:"exact",head:true}).in("assignment_id",ids).in("status",["SUBMITTED","LATE"]):{count:0,error:null};
  if(pending.error)throw new Error("Оқушы жұмыстары жүктелмеді.");
  return {source:"supabase",data:{profile:{userId:p.userId,firstName:p.firstName,lastName:p.lastName,email:p.email,phone:p.phone,subjects:names,isClassTeacher:classRows.some(c=>c.class_teacher_id===p.userId)},
    classes:classRows.map(c=>({id:c.id,name:c.name,academicYear:c.academic_year,subject:names.join(", "),room:"",studentCount:0,isClassTeacher:c.class_teacher_id===p.userId})),
    lessons:schedule.entries.filter(e=>e.status!=="cancelled").map(e=>({id:e.id,title:e.subject,subject:e.subject,className:e.className,room:e.room,startsAt:e.startsAt,endsAt:e.endsAt})),
    assignments:rows.map(r=>({id:r.id,title:r.title,description:r.description||"",dueAt:r.due_at,subject:r.subjects?.name||"",status:(r.status==="closed"||r.status==="archived"?"GRADED":"PENDING") as Assignment["status"],grade:null})),pendingSubmissions:pending.count||0,classAlerts:[]}};
}
