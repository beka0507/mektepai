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

export function defaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "STUDENT":
      return "/app/student";
    case "TEACHER":
      return "/app/teacher";
    case "PARENT":
      return "/app/parent";
    case "DIRECTOR":
      return "/app/director";
    case "DEPUTY":
      return "/app/deputy";
    default:
      return "/app";
  }
}

export function canAccessPath(role: UserRole, pathname: string): boolean {
  if (pathname === "/app" || pathname === "/app/") return true;
  if (pathname.startsWith("/app/ai/studio")) return ["TEACHER","DIRECTOR","DEPUTY"].includes(role);
  if (pathname.startsWith("/app/ai") || pathname.startsWith("/app/community")) return true;

  if (pathname.startsWith("/app/student")) return role === "STUDENT";
  if (pathname.startsWith("/app/teacher")) return role === "TEACHER";
  if (pathname.startsWith("/app/parent")) return role === "PARENT";
  if (pathname.startsWith("/app/director")) return role === "DIRECTOR";
  if (pathname.startsWith("/app/deputy")) return role === "DEPUTY";

  return true;
}
