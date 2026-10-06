import type { Actor } from "@/lib/auth/actor";
import { searchKnowledgeBase } from "@/services/knowledge-base/search";
import { buildKnowledgeContext } from "@/lib/ai/knowledge-context";

/** searchKnowledgeBase / getSchoolInfo tools — both delegate to the single, already
 * permission-aware Knowledge Base search + context builder (no parallel implementation). */
export async function searchKnowledgeBaseTool(actor: Actor, query: string) {
  return buildKnowledgeContext({ schoolId: actor.schoolId, userId: actor.userId, role: actor.role, query, limit: 5 });
}

export async function getSchoolInfoTool(actor: Actor, query: string) {
  return searchKnowledgeBase({ schoolId: actor.schoolId, userId: actor.userId, role: actor.role, query, limit: 5 });
}
