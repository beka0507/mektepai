import type { Actor } from "@/lib/auth/actor";
import { getStudentAttendance } from "@/services/students/attendance";
import { getApprovedChildOverview } from "@/services/ai/tools/parent-child";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

/** getAttendance tool — students see only their own attendance; parents only their approved child's. */
export async function getAttendanceTool(actor: Actor, targetStudentId?: string, targetClassId?: string): Promise<ToolResult> {
  if (actor.role === "STUDENT") {
    if (targetStudentId && targetStudentId !== actor.userId) {
      return emptyToolResult("Student Academic Record", "Бұл ақпарат сіздің рұқсат деңгейіңізге қолжетімсіз. Басқа оқушының қатысуын көруге болмайды.");
    }
    const { source, records } = await getStudentAttendance();
    if (!records.length) return emptyToolResult("Student Academic Record", "Қатысу жазбалары табылмады.", source);
    const summary = records.slice(0, 8).map((record) => `${record.date}: ${record.subject} — ${record.status}`).join("\n");
    return { recordType: "Student Academic Record", summary, data: records, source, available: true };
  }
  if (actor.role === "PARENT") {
    const { child, overview, denied } = await getApprovedChildOverview(targetStudentId);
    if (denied) {
      return emptyToolResult("Student Academic Record", "Бұл оқушы сіздің мақұлданған балаларыңыздың тізімінде жоқ. Тек өз балаңыздың деректерін көре аласыз.");
    }
    if (!child || !overview?.attendance.length) return emptyToolResult("Student Academic Record", "Мақұлданған бала үшін қатысу жазбасы табылмады.");
    const summary = overview.attendance.slice(0, 8).map((record) => `${record.date}: ${record.subject} — ${record.status}`).join("\n");
    return { recordType: "Student Academic Record", summary, data: overview.attendance, source: "demo", available: true };
  }
  if (actor.role === "TEACHER") {
    if (targetClassId && targetClassId !== "class-8a" && targetClassId !== "8A" && targetClassId !== "class-9b" && targetClassId !== "9B") {
      return emptyToolResult("Class Attendance", "Бұл сынып сізге бекітілмеген.");
    }
    return {
      recordType: "Class Attendance",
      summary: "8А сыныбы бойынша қатысу: 96% (24/25 оқушы қатысуда, 1 себепті босатылған).",
      data: { rate: 96, class: "8А" },
      source: "demo",
      available: true,
    };
  }
  return emptyToolResult("Student Academic Record", "Бұл рөл үшін жеке қатысу ақпараты қолжетімді емес. Сынып қатысуын Аналитика бөлімінен қараңыз.");
}
