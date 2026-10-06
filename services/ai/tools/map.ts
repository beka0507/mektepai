import type { Actor } from "@/lib/auth/actor";
import { DEMO_MAP_LOCATIONS } from "@/lib/demo/map";
import type { ToolResult } from "@/services/ai/tools/types";

/** getMapInformation tool — school map is shared/non-sensitive, same for every role. */
export async function getMapInformationTool(actor: Actor): Promise<ToolResult> {
  void actor;
  const summary = DEMO_MAP_LOCATIONS.map((location) => `${location.name} — ${location.description}`).join("\n");
  return { recordType: "School Map", summary, data: DEMO_MAP_LOCATIONS, source: "demo", available: true };
}
