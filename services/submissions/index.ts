import { DEMO_SUBMISSIONS } from "@/lib/demo/academic";
import type { AcademicSubmission, SubmissionStatus } from "@/types/academic";
export async function getStudentSubmission(assignmentId:string,studentId="demo-student"){ return { source:"demo" as const, submission: DEMO_SUBMISSIONS.find(s=>s.assignmentId===assignmentId&&s.studentId===studentId)||null }; }
export async function getAssignmentSubmissions(assignmentId:string){ return { source:"demo" as const, submissions:DEMO_SUBMISSIONS.filter(s=>s.assignmentId===assignmentId) }; }
export async function submitAssignment(input:Pick<AcademicSubmission,"assignmentId"|"studentId"|"content">){ const submission:AcademicSubmission={id:"demo-submission",...input,studentName:"Ерасыл Тұрсынов",submittedAt:new Date().toISOString(),status:"submitted",score:null,feedback:null,gradedAt:null}; return {source:"demo" as const,submission}; }
export async function reviewSubmission(id:string,patch:Pick<AcademicSubmission,"score"|"feedback">){ const item=DEMO_SUBMISSIONS.find(s=>s.id===id); return {source:"demo" as const,submission:item?{...item,...patch,status:"reviewed" as SubmissionStatus,gradedAt:new Date().toISOString()}:null}; }
