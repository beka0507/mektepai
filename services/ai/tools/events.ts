import type { Actor } from "@/lib/auth/actor";
import { getAdminOverview } from "@/services/admin/overview";
import { getUserNotifications } from "@/services/notifications";
import { emptyToolResult, type ToolResult } from "@/services/ai/tools/types";

/** getEvents tool — reuses admin overview events for Deputy/Director and the school-category
 * notification feed for everyone else (no new events table/service). */
export async function getEventsTool(actor: Actor): Promise<ToolResult> {
  if (actor.role === "DIRECTOR" || actor.role === "DEPUTY") {
    const { source, data } = await getAdminOverview(actor.role);
    if (!data.events.length) return emptyToolResult("School Events", "Жоспарланған іс-шара жоқ.", source);
    const summary = data.events.map((event) => `${event.title}${event.description ? ` — ${event.description}` : ""}`).join("\n");
    return { recordType: "School Events", summary, data: data.events, source, available: true };
  }
  const { source, notifications } = await getUserNotifications("school");
  if (!notifications.length) return emptyToolResult("School Events", "Жоспарланған іс-шара жоқ.", source);
  const summary = notifications.slice(0, 6).map((item) => item.title).join("\n");
  return { recordType: "School Events", summary, data: notifications, source, available: true };
}
