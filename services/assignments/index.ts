import { DEMO_ACADEMIC_ASSIGNMENTS } from "@/lib/demo/academic";
import type { AcademicAssignment, AcademicAssignmentStatus } from "@/types/academic";
export async function getStudentAssignments(): Promise<{source:"demo"|"supabase"; assignments:AcademicAssignment[]}> { return { source:"demo", assignments: DEMO_ACADEMIC_ASSIGNMENTS.filter(a=>a.status==="published") }; }
export async function getTeacherAssignments(): Promise<{source:"demo"|"supabase"; assignments:AcademicAssignment[]}> { return { source:"demo", assignments: DEMO_ACADEMIC_ASSIGNMENTS }; }
export async function createAssignment(input:Omit<AcademicAssignment,"id">):Promise<AcademicAssignment>{ return { ...input, id:"demo-created-assignment" }; }
export async function updateAssignment(id:string,patch:Partial<AcademicAssignment>):Promise<AcademicAssignment|null>{ const item=DEMO_ACADEMIC_ASSIGNMENTS.find(a=>a.id===id); return item?{...item,...patch}:null; }
export async function publishAssignment(id:string){ return { ok:DEMO_ACADEMIC_ASSIGNMENTS.some(a=>a.id===id), status:"published" as AcademicAssignmentStatus }; }
export async function closeAssignment(id:string){ return { ok:DEMO_ACADEMIC_ASSIGNMENTS.some(a=>a.id===id), status:"closed" as AcademicAssignmentStatus }; }
export async function archiveAssignment(id:string){ return { ok:DEMO_ACADEMIC_ASSIGNMENTS.some(a=>a.id===id), status:"archived" as AcademicAssignmentStatus }; }
