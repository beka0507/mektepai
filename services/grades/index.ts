import { DEMO_ACADEMIC_GRADES } from "@/lib/demo/academic";
import type { AcademicGrade } from "@/types/academic";
export async function getStudentGrades(){ return {source:"demo" as const,grades:DEMO_ACADEMIC_GRADES}; }
export async function getTeacherGrades(){ return {source:"demo" as const,grades:DEMO_ACADEMIC_GRADES}; }
export async function createGrade(input:Omit<AcademicGrade,"id">){ return {source:"demo" as const,grade:{...input,id:"demo-grade"}}; }
export async function updateGrade(id:string,patch:Partial<AcademicGrade>){ const grade=DEMO_ACADEMIC_GRADES.find(g=>g.id===id); return {source:"demo" as const,grade:grade?{...grade,...patch}:null}; }
export async function getSubjectSummary(subject:string){ const grades=DEMO_ACADEMIC_GRADES.filter(g=>g.subject===subject); return {subject,totalGraded:grades.length,average:grades.length?Math.round(grades.reduce((sum,g)=>sum+g.value,0)/grades.length*10)/10:0,bjb:grades.filter(g=>g.type==="BJB").length,tjb:grades.filter(g=>g.type==="TJB").length}; }
