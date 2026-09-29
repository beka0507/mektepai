import { DEMO_ACADEMIC_ATTENDANCE } from "@/lib/demo/academic";
import type { AcademicAttendance } from "@/types/academic";
export async function getStudentAttendance(){return {source:"demo" as const,records:DEMO_ACADEMIC_ATTENDANCE};}
export async function getClassAttendance(classId="class-8a"){return {source:"demo" as const,records:DEMO_ACADEMIC_ATTENDANCE.filter(r=>r.classId===classId)};}
export async function recordAttendance(input:Omit<AcademicAttendance,"id">){return {source:"demo" as const,record:{...input,id:"demo-attendance"}};}
export async function updateAttendance(id:string,patch:Partial<AcademicAttendance>){const record=DEMO_ACADEMIC_ATTENDANCE.find(r=>r.id===id);return {source:"demo" as const,record:record?{...record,...patch}:null};}
export async function getAttendanceSummary(records=DEMO_ACADEMIC_ATTENDANCE){const present=records.filter(r=>r.status==="PRESENT"||r.status==="LATE").length;return {total:records.length,present,excused:records.filter(r=>r.status==="EXCUSED").length,absent:records.filter(r=>r.status==="ABSENT").length,percentage:records.length?Math.round(present/records.length*100):100};}
