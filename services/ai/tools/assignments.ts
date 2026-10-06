import type { Actor } from "@/lib/auth/actor";
import { getStudentAssignments } from "@/services/students/assignments";
import { getTeacherOverview } from "@/services/teachers/overview";
import { getApprovedChildOverview } from "@/services/ai/tools/parent-child";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

/** getAssignments tool — students/parents see only their own/approved-child assignments;
 * teachers see their own class assignment overview (never another teacher's). */
export async function getAssignmentsTool(actor: Actor, targetStudentId?: string, targetClassId?: string): Promise<ToolResult> {
  if (actor.role === "STUDENT") {
    if (targetStudentId && targetStudentId !== actor.userId) {
      return emptyToolResult("Student Academic Record", "Бұл ақпарат сіздің рұқсат деңгейіңізге қолжетімсіз. Басқа оқушының тапсырмаларын көруге болмайды.");
    }
    const { source, assignments } = await getStudentAssignments();
    if (!assignments.length) return emptyToolResult("Student Academic Record", "Үй тапсырмалары табылмады.", source);
    const summary = assignments.slice(0, 8).map((assignment) => `${assignment.subject}: ${assignment.title}${assignment.dueAt ? ` · мерзімі ${assignment.dueAt.slice(0, 10)}` : ""}`).join("\n");
    return { recordType: "Student Academic Record", summary, data: assignments, source, available: true };
  }
  if (actor.role === "PARENT") {
    const { child, overview, denied } = await getApprovedChildOverview(targetStudentId);
    if (denied) {
      return emptyToolResult("Student Academic Record", "Бұл оқушы сіздің мақұлданған балаларыңыздың тізімінде жоқ. Тек өз балаңыздың деректерін көре аласыз.");
    }
    if (!child || !overview?.assignments.length) return emptyToolResult("Student Academic Record", "Мақұлданған бала үшін тапсырма табылмады.");
    const summary = overview.assignments.slice(0, 8).map((assignment) => `${assignment.subject}: ${assignment.title}`).join("\n");
    return { recordType: "Student Academic Record", summary, data: overview.assignments, source: "demo", available: true };
  }
  if (actor.role === "TEACHER") {
    if (targetClassId && targetClassId !== "class-8a" && targetClassId !== "8A" && targetClassId !== "class-9b" && targetClassId !== "9B") {
      return emptyToolResult("Teacher Academic Record", "Бұл сынып сізге бекітілмеген.");
    }
    const { source, data } = await getTeacherOverview();
    const summary = `Тексерілмеген жұмыс саны: ${data.pendingSubmissions}\n${data.classAlerts.join("\n")}`;
    return { recordType: "Student Academic Record", summary, data, source, available: true };
  }
  return emptyToolResult("Student Academic Record", "Бұл рөл үшін жеке тапсырма ақпараты қолжетімді емес.");
}
