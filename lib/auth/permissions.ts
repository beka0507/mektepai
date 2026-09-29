import type { UserRole } from "@/types/auth";

export const permissions: Record<string, readonly UserRole[]> = {
  viewOwnStudentData: ["STUDENT", "PARENT", "TEACHER", "DEPUTY", "DIRECTOR"],
  viewOwnAiHistory: ["STUDENT", "TEACHER", "PARENT", "DEPUTY", "DIRECTOR"],
  manageOwnAssignments: ["TEACHER", "DEPUTY", "DIRECTOR"],
  viewOwnClasses: ["TEACHER", "DEPUTY", "DIRECTOR"],
  manageOwnGrades: ["TEACHER", "DEPUTY", "DIRECTOR"],
  markOwnAttendance: ["TEACHER", "DEPUTY", "DIRECTOR"],
  manageOwnMaterials: ["TEACHER", "DEPUTY", "DIRECTOR"],
  viewSchoolAnalytics: ["DEPUTY", "DIRECTOR"],
  manageKnowledgeBase: ["TEACHER", "DEPUTY", "DIRECTOR"],
  publishSchoolDocument: ["DEPUTY", "DIRECTOR"],
  manageEmergencyMode: ["DEPUTY", "DIRECTOR"],
  approveParentLink: ["DEPUTY", "DIRECTOR"],
  viewAuditLogs: ["DIRECTOR"],
  manageSchoolSetup: ["DIRECTOR"],
  manageAdminAccounts: ["DIRECTOR"],
  managePermissions: ["DIRECTOR"],
  manageTeachers: ["DEPUTY", "DIRECTOR"],
  manageStudents: ["DEPUTY", "DIRECTOR"],
  manageClasses: ["DEPUTY", "DIRECTOR"],
  manageEvents: ["DEPUTY", "DIRECTOR"],
  manageAnnouncements: ["DEPUTY", "DIRECTOR"],
};

export type Permission = keyof typeof permissions;

export function hasPermission(role: UserRole | null | undefined, permission: Permission) {
  return Boolean(role && permissions[permission].includes(role));
}

export function assertPermission(role: UserRole | null | undefined, permission: Permission) {
  if (!hasPermission(role, permission)) {
    throw new Error(`FORBIDDEN: ${permission}`);
  }
}