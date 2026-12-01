import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_SCHEDULE_ENTRIES, detectDemoConflicts } from "@/lib/demo/schedule";
export { detectDemoConflicts } from "@/lib/demo/schedule";
import type { ScheduleConflict, ScheduleEntry, ScheduleRole, ScheduleStatus } from "@/types/schedule";

export type ScheduleResult = { source: "demo" | "supabase"; entries: ScheduleEntry[] };

function demoForRole(role: ScheduleRole): ScheduleEntry[] {
  if (role === "STUDENT") return DEMO_SCHEDULE_ENTRIES.filter((entry) => entry.classId === "class-8a");
  if (role === "TEACHER") return DEMO_SCHEDULE_ENTRIES.filter((entry) => entry.teacherId === "demo-teacher");
  return DEMO_SCHEDULE_ENTRIES;
}

type Row = {id:string;school_id:string;academic_year_id:string|null;term_id:string|null;class_id:string;subject_id:string;teacher_id:string|null;room_id:string|null;room:string|null;weekday:number|null;starts_at:string;ends_at:string;lesson_number:number|null;date_override:string|null;status:ScheduleStatus;classes:{name:string}|null;subjects:{name:string}|null;teacher_profile:{first_name:string;last_name:string}|null;substitute_profile:{first_name:string;last_name:string}|null;rooms:{number:string}|null};
const clock=(v:string)=>new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Almaty",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(v));
const weekday=(v:string)=>["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Almaty",weekday:"short"}).format(new Date(v)))+1;
const fullName=(p:Row["teacher_profile"])=>p?[p.first_name,p.last_name].join(" ").trim():"";
async function readSchedule(role:ScheduleRole,studentId?:string):Promise<ScheduleResult>{
  const auth=await getAuthState();
  if(!auth.configured)return {source:"demo",entries:demoForRole(role)};
  const empty:ScheduleResult={source:"supabase",entries:[]};
  if(!auth.profile||auth.profile.role!==role||!auth.userId)return empty;
  const db=await createSupabaseServerClient();if(!db)return empty;
  let query=db.from("schedule").select("id,school_id,academic_year_id,term_id,class_id,subject_id,teacher_id,room_id,room,weekday,starts_at,ends_at,lesson_number,date_override,status,classes(name),subjects(name),teacher_profile:profiles!schedule_teacher_id_fkey(first_name,last_name),substitute_profile:profiles!schedule_substitute_teacher_id_fkey(first_name,last_name),rooms(number)").eq("school_id",auth.profile.schoolId);
  if(role==="STUDENT"||role==="PARENT"){
    if(role==="PARENT"){
      if(!studentId)return empty;
      const {data:link}=await db.from("parent_links").select("student_id").eq("parent_id",auth.userId).eq("student_id",studentId).eq("status","APPROVED").not("approved_at","is",null).maybeSingle();
      if(!link)return empty;
    }
    const {data:memberships,error}=await db.from("class_memberships").select("class_id").eq("student_id",role==="PARENT"?studentId!:auth.userId);
    if(error)throw new Error("Сынып деректерін оқу мүмкін болмады.");
    if(!memberships?.length)return empty;
    query=query.in("class_id",memberships.map(m=>m.class_id));
  } else if(role==="TEACHER"){query=query.eq("teacher_id",auth.userId);}
  const {data,error}=await query.order("weekday").order("starts_at");
  if(error)throw new Error("Сабақ кестесін жүктеу мүмкін болмады.");
  const entries=((data||[]) as unknown as Row[]).map(r=>({id:r.id,schoolId:r.school_id,academicYearId:r.academic_year_id,termId:r.term_id,classId:r.class_id,className:r.classes?.name||"",subjectId:r.subject_id,subject:r.subjects?.name||"",teacherId:r.teacher_id,teacher:fullName(r.teacher_profile),roomId:r.room_id,room:r.rooms?.number||r.room||"",weekday:r.weekday||weekday(r.starts_at),startsAt:clock(r.starts_at),endsAt:clock(r.ends_at),lessonNumber:r.lesson_number,dateOverride:r.date_override,status:r.status,substituteTeacher:fullName(r.substitute_profile)||null}));
  return {source:"supabase",entries};
}
export async function getStudentSchedule():Promise<ScheduleResult>{return readSchedule("STUDENT");}
export async function getTeacherSchedule():Promise<ScheduleResult>{return readSchedule("TEACHER");}
export async function getParentSchedule(studentId?:string):Promise<ScheduleResult>{return readSchedule("PARENT",studentId);}
export async function getSchoolSchedule():Promise<ScheduleResult>{const auth=await getAuthState();return readSchedule(auth.profile?.role==="DEPUTY"?"DEPUTY":"DIRECTOR");}
export async function createScheduleEntry(input: Omit<ScheduleEntry, "id">): Promise<{ ok: boolean; conflicts: ScheduleConflict[] }> {
  const conflicts = detectDemoConflicts([...DEMO_SCHEDULE_ENTRIES, { ...input, id: "new-entry" }]);
  return { ok: conflicts.length === 0, conflicts };
}
export async function updateScheduleEntry(id: string, patch: Partial<ScheduleEntry>): Promise<{ ok: boolean; conflicts: ScheduleConflict[] }> {
  const entries = DEMO_SCHEDULE_ENTRIES.map((entry) => entry.id === id ? { ...entry, ...patch } : entry);
  const conflicts = detectDemoConflicts(entries);
  return { ok: conflicts.length === 0, conflicts };
}
export async function cancelScheduleEntry(id: string): Promise<{ ok: boolean }> {
  return { ok: DEMO_SCHEDULE_ENTRIES.some((entry) => entry.id === id) };
}
export async function detectScheduleConflicts(entries = DEMO_SCHEDULE_ENTRIES): Promise<ScheduleConflict[]> {
  return detectDemoConflicts(entries);
}
export const scheduleStatusLabels: Record<ScheduleStatus, string> = { scheduled: "Жоспарланған", cancelled: "Болдырылмаған", moved: "Ауыстырылған", substitute: "Ауыстырушы мұғалім" };
