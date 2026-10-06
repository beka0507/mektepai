import type { Actor } from "@/lib/auth/actor";
import { getUserNotifications } from "@/services/notifications";
import { getStoredAnnouncements, getStoredEmergencyAlert } from "@/services/academic-store";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

/** getNotifications tool — combines personal notifications, announcements and emergency alerts. */
export async function getNotificationsTool(actor: Actor): Promise<ToolResult> {
  const { source, notifications } = await getUserNotifications("unread");
  const emergency = getStoredEmergencyAlert();
  const announcements = getStoredAnnouncements(actor.role);

  const parts: string[] = [];

  if (emergency.active) {
    parts.push(`[ТӨТЕНШЕ ЖАҒДАЙ]: ${emergency.title} — ${emergency.message}. Нұсқаулық: ${emergency.instruction}`);
  }

  if (announcements.length > 0) {
    const annSummary = announcements
      .slice(0, 3)
      .map((a) => `[Хабарландыру]: ${a.title} (${a.author}) — ${a.body}`)
      .join("\n");
    parts.push(annSummary);
  }

  if (notifications.length > 0) {
    const notifSummary = notifications.slice(0, 4).map((item) => `${item.title}: ${item.message}`).join("\n");
    parts.push(notifSummary);
  }

  if (!parts.length) return emptyToolResult("School Notifications", "Оқылмаған хабарлама немесе жаңа хабарландыру жоқ.", source);

  return {
    recordType: "School Notifications",
    summary: parts.join("\n\n"),
    data: { notifications, announcements, emergency },
    source,
    available: true,
  };
}
