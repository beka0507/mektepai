import type { KnowledgeSource } from "@/services/knowledge-base/sources";
import type { AISource } from "@/types/ai";

/** Adapts existing Knowledge Base source metadata into the generic AI source model. Reuses
 * services/knowledge-base/sources.ts rather than re-deriving document metadata. */
export function fromKnowledgeSources(sources: KnowledgeSource[]): AISource[] {
  return sources.map((source) => ({
    kind: "KNOWLEDGE_BASE",
    title: source.title,
    verified: source.verified,
    documentId: source.documentId,
    pageNumber: source.pageNumber,
    section: source.section,
    publicationDate: source.publicationDate,
    documentType: source.documentType,
  }));
}

/** Source citation for verified school database records (schedule, grades, assignments, etc.). */
export function schoolRecordSource(recordType: string, title: string, verified: boolean): AISource {
  return { kind: "SCHOOL_RECORD", title, verified, recordType };
}
