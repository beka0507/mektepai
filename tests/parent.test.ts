import { describe, expect, it } from "vitest";
import { getParentChildOverview, getParentChildren, getParentNotifications } from "../services/parents/overview";

describe("parent approved-child access", () => {
  it("returns only the approved demo child relationship", async () => {
    const { children } = await getParentChildren();
    expect(children).toHaveLength(1);
    expect(children[0].status).toBe("APPROVED");
  });

  it("returns child data for the approved child", async () => {
    const { children } = await getParentChildren();
    const { overview } = await getParentChildOverview(children[0].student.userId);
    expect(overview).not.toBeNull();
    expect(overview?.grades.length).toBeGreaterThan(0);
  });

  it("denies an unapproved or other student id", async () => {
    const unapproved = await getParentChildOverview("other-student-id");
    expect(unapproved.overview).toBeNull();
  });

  it("returns parent notifications without exposing AI conversations", async () => {
    const { notifications } = await getParentNotifications();
    expect(notifications.length).toBeGreaterThan(0);
    expect(notifications.every((item) => !item.title.toLowerCase().includes("ai chat"))).toBe(true);
  });
});
