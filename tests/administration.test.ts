import { describe, expect, it } from "vitest";
import { assertPermission, hasPermission } from "../lib/auth/permissions";
import { demoAdminOverview } from "../lib/demo/admin";

describe("administration RBAC boundaries", () => {
  it("allows Director-only controls only to Director", () => {
    expect(hasPermission("DIRECTOR", "manageSchoolSetup")).toBe(true);
    expect(hasPermission("DEPUTY", "manageSchoolSetup")).toBe(false);
    expect(() => assertPermission("DEPUTY", "manageAdminAccounts")).toThrow("FORBIDDEN");
  });

  it("allows Deputy operational management but not highest permissions", () => {
    expect(hasPermission("DEPUTY", "manageTeachers")).toBe(true);
    expect(hasPermission("DEPUTY", "manageClasses")).toBe(true);
    expect(hasPermission("DEPUTY", "manageEvents")).toBe(true);
    expect(hasPermission("DEPUTY", "viewAuditLogs")).toBe(false);
    expect(hasPermission("TEACHER", "manageTeachers")).toBe(false);
    expect(hasPermission("STUDENT", "manageClasses")).toBe(false);
    expect(hasPermission("PARENT", "manageAnnouncements")).toBe(false);
  });

  it("keeps admin demo records school-scoped by role", () => {
    expect(demoAdminOverview("DIRECTOR").profile.role).toBe("DIRECTOR");
    expect(demoAdminOverview("DEPUTY").profile.role).toBe("DEPUTY");
  });
});
