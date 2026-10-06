import type { AIIntent } from "@/types/ai";

export { getScheduleTool } from "@/services/ai/tools/schedule";
export { getGradesTool } from "@/services/ai/tools/grades";
export { getAssignmentsTool } from "@/services/ai/tools/assignments";
export { getAttendanceTool } from "@/services/ai/tools/attendance";
export { getProgressTool } from "@/services/ai/tools/progress";
export { getNotificationsTool } from "@/services/ai/tools/notifications";
export { getEventsTool } from "@/services/ai/tools/events";
export { getMapInformationTool } from "@/services/ai/tools/map";
export { searchKnowledgeBaseTool, getSchoolInfoTool } from "@/services/ai/tools/knowledge";

const toolNamesByIntent: Partial<Record<AIIntent, string[]>> = {
  SCHEDULE_QUERY: ["getSchedule"],
  GRADE_QUERY: ["getGrades"],
  HOMEWORK_QUERY: ["getAssignments"],
  ATTENDANCE_QUERY: ["getAttendance"],
  PROGRESS_QUERY: ["getProgress"],
  KNOWLEDGE_BASE_QUERY: ["searchKnowledgeBase"],
  SCHOOL_INFORMATION: ["getSchoolInfo"],
  EVENT_QUERY: ["getEvents"],
  MAP_QUERY: ["getMapInformation"],
};

export function toolNamesForIntent(intent: AIIntent): string[] {
  return toolNamesByIntent[intent] ?? [];
}
