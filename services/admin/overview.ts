import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoAdminOverview } from "@/lib/demo/admin";
import type { AdminOverview, AdminRole } from "@/types/admin";

export async function getAdminOverview(role:AdminRole):Promise<{source:"demo"|"supabase";data:AdminOverview}>{
  const auth=await getAuthState();
  if(!auth.configured)return {source:"demo",data:demoAdminOverview(role)};
  const profile=auth.profile;
  if(!profile||profile.role!==role)throw new Error("Рұқсат жоқ.");
  const db=await createSupabaseServerClient();if(!db)throw new Error("Дерекқор қолжетімсіз.");
  const school=profile.schoolId;
  const [people,classes,attendance,events,announcements,emergencies,audit]=await Promise.all([
    db.from("profiles").select("user_id,first_name,last_name,role,is_active,onboarding_required,is_teacher_approved").eq("school_id",school),
    db.from("classes").select("id,name,academic_year").eq("school_id",school).is("archived_at",null),
    db.from("attendance").select("status").eq("school_id",school),
    db.from("school_events").select("id,title,description").eq("school_id",school).is("archived_at",null),
    db.from("school_announcements").select("id,title,body").eq("school_id",school).is("archived_at",null),
    db.from("emergency_alerts").select("id,title,message").eq("school_id",school).eq("active",true),
    role==="DIRECTOR"?db.from("audit_logs_admin").select("id,action,entity,created_at").eq("school_id",school).order("created_at",{ascending:false}).limit(50):Promise.resolve({data:[],error:null}),
  ]);
  if(people.error||classes.error||attendance.error||events.error||announcements.error||emergencies.error||audit.error)throw new Error("Мектеп деректерін жүктеу мүмкін болмады.");
  const active=(people.data||[]).filter(p=>p.is_active&&!p.onboarding_required);
  const students=active.filter(p=>p.role==="STUDENT"),teachers=active.filter(p=>p.role==="TEACHER"&&p.is_teacher_approved);
  const rec=(p:typeof students[number])=>({id:p.user_id,title:[p.first_name,p.last_name].join(" "),description:p.role,status:"Белсенді"});
  const att=attendance.data||[];
  return {source:"supabase",data:{profile:{userId:profile.userId,firstName:profile.firstName,lastName:profile.lastName,email:profile.email,role},
    stats:{students:students.length,teachers:teachers.length,classes:classes.data?.length||0,attendance:att.length?Math.round(att.filter(a=>["PRESENT","LATE"].includes(a.status)).length/att.length*100):null,activeStudents:students.length,teacherActivity:null,pendingActions:0},
    teachers:teachers.map(rec),students:students.map(rec),classes:(classes.data||[]).map(c=>({id:c.id,title:c.name,description:c.academic_year})),events:(events.data||[]).map(e=>({id:e.id,title:e.title,description:e.description||""})),announcements:(announcements.data||[]).map(e=>({id:e.id,title:e.title,description:e.body||""})),emergencies:(emergencies.data||[]).map(e=>({id:e.id,title:e.title,description:e.message||""})),audit:(audit.data||[]).map(e=>({id:e.id,title:e.action,description:e.entity,meta:e.created_at}))}};
}
