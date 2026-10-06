import type { Actor } from "@/lib/auth/actor";
import { getStudentGrades } from "@/services/students/grades";
import { getApprovedChildOverview } from "@/services/ai/tools/parent-child";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

function formatGrades(grades: { subject: string; value: number; type: string }[]): string {
  return grades.slice(0, 8).map((grade) => `${grade.subject}: ${grade.value} (${grade.type})`).join("\n");
}

/** getGrades tool — students see only their own grades; parents only their approved child's. */
export async function getGradesTool(actor: Actor, targetStudentId?: string): Promise<ToolResult> {
  if (actor.role === "STUDENT") {
    if (targetStudentId && targetStudentId !== actor.userId) {
      return emptyToolResult("Student Academic Record", "Бұл ақпарат сіздің рұқсат деңгейіңізге қолжетімсіз. Басқа оқушының бағасын көруге болмайды.");
    }
    const { source, grades } = await getStudentGrades();
    if (!grades.length) return emptyToolResult("Student Academic Record", "Бағалар табылмады.", source);
    return { recordType: "Student Academic Record", summary: formatGrades(grades), data: grades, source, available: true };
  }
  if (actor.role === "PARENT") {
    const { child, overview, denied } = await getApprovedChildOverview(targetStudentId);
    if (denied) {
      return emptyToolResult("Student Academic Record", "Бұл оқушы сіздің мақұлданған балаларыңыздың тізімінде жоқ. Тек өз балаңыздың деректерін көре аласыз.");
    }
    if (!child || !overview?.grades.length) return emptyToolResult("Student Academic Record", "Мақұлданған бала үшін баға табылмады.");
    return { recordType: "Student Academic Record", summary: formatGrades(overview.grades), data: overview.grades, source: "demo", available: true };
  }
  return emptyToolResult("Student Academic Record", "Бұл рөл үшін жеке баға ақпараты қолжетімді емес. Сынып үлгерімін Аналитика бөлімінен қараңыз.");
}
