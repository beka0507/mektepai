import { describe, expect, it } from "vitest";
import { assertPermission, hasPermission } from "../lib/auth/permissions";

describe("role permissions", () => {
  it("keeps student AI history private to the owner boundary", () => {
    expect(hasPermission("STUDENT", "viewOwnAiHistory")).toBe(true);
    expect(hasPermission("TEACHER", "viewOwnAiHistory")).toBe(true);
    expect(hasPermission(null, "viewOwnAiHistory")).toBe(false);
  });

  it("allows only directors to view audit logs", () => {
    expect(hasPermission("DIRECTOR", "viewAuditLogs")).toBe(true);
    expect(hasPermission("DEPUTY", "viewAuditLogs")).toBe(false);
  });

  it("throws a stable forbidden error for unauthorized operations", () => {
    expect(() => assertPermission("STUDENT", "manageEmergencyMode")).toThrow("FORBIDDEN: manageEmergencyMode");
  });
});