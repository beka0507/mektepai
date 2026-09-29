import { describe, expect, it } from "vitest";
import { getUnreadCount, getUserNotifications, markAllAsRead } from "../services/notifications";

describe("Unified notification service", () => {
  it("returns own demo notifications and unread count", async () => {
    const all = await getUserNotifications("all");
    const unread = await getUnreadCount();
    expect(all.notifications.length).toBeGreaterThan(0);
    expect(unread.count).toBe(all.notifications.filter(n => !n.readAt).length);
  });
  it("filters unread and categories", async () => {
    const unread = await getUserNotifications("unread");
    const urgent = await getUserNotifications("urgent");
    expect(unread.notifications.every(n => !n.readAt)).toBe(true);
    expect(urgent.notifications.every(n => n.category === "urgent")).toBe(true);
  });
  it("supports mark-all read service contract", async () => {
    expect((await markAllAsRead()).ok).toBe(true);
  });
  it("contains critical emergency notifications", async () => {
    const urgent = await getUserNotifications("urgent");
    expect(urgent.notifications.some(n => n.type === "emergency_alert" && n.priority === "critical")).toBe(true);
  });
});
