import type { Actor } from "@/lib/auth/actor";
import { getStudentProgress } from "@/services/students/progress";
import { getApprovedChildOverview } from "@/services/ai/tools/parent-child";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

/** getProgress tool — students see only their own progress; parents only their approved child's. */
export async function getProgressTool(actor: Actor): Promise<ToolResult> {
  if (actor.role === "STUDENT") {
    const { source, subjects, streak } = await getStudentProgress();
    if (!subjects.length) return emptyToolResult("Student Academic Record", "Прогресс деректері табылмады.", source);
    const summary = `Күнделікті серия: ${streak} күн\n${subjects.slice(0, 6).map((subject) => `${subject.subject}: ${subject.averageGrade}%`).join("\n")}`;
    return { recordType: "Student Academic Record", summary, data: { subjects, streak }, source, available: true };
  }
  if (actor.role === "PARENT") {
    const { child, overview } = await getApprovedChildOverview();
    if (!child || !overview?.progress.length) return emptyToolResult("Student Academic Record", "Мақұлданған бала үшін прогресс табылмады.");
    const summary = overview.progress.slice(0, 6).map((subject) => `${subject.subject}: ${subject.averageGrade}%`).join("\n");
    return { recordType: "Student Academic Record", summary, data: overview.progress, source: "demo", available: true };
  }
  return emptyToolResult("Student Academic Record", "Бұл рөл үшін жеке прогресс ақпараты қолжетімді емес. Сынып үлгерімін Аналитика бөлімінен қараңыз.");
}
