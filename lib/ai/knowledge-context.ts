import type { KnowledgeBaseActor } from "@/types/knowledge-base";
import { mapKnowledgeSources } from "@/services/knowledge-base/sources";
import { searchKnowledgeBase } from "@/services/knowledge-base/search";

export type KnowledgeContextResult = {
  context: string;
  sources: ReturnType<typeof mapKnowledgeSources>;
  hasVerifiedSources: boolean;
  state: "VERIFIED_SOURCES_AVAILABLE" | "NO_VERIFIED_SCHOOL_SOURCE";
};

export async function buildKnowledgeContext(input: {
  schoolId: string;
  userId: string;
  role: KnowledgeBaseActor["role"];
  query: string;
  subjectId?: string;
  classId?: string;
  limit?: number;
}): Promise<KnowledgeContextResult> {
  const results = await searchKnowledgeBase(input);
  const verified = results.filter((result) => result.source.verified);
  const sources = mapKnowledgeSources(verified);
  if (verified.length === 0) {
    return { context: "", sources: [], hasVerifiedSources: false, state: "NO_VERIFIED_SCHOOL_SOURCE" };
  }
  return {
    context: verified.map((result) => `[${result.documentTitle}${result.pageNumber ? `, page ${result.pageNumber}` : ""}${result.section ? `, ${result.section}` : ""}]\n${result.content}`).join("\n\n"),
    sources,
    hasVerifiedSources: true,
    state: "VERIFIED_SOURCES_AVAILABLE",
  };
}