import type { KnowledgeSearchResult } from "@/services/knowledge-base/search";

export type KnowledgeSource = {
  documentId: string;
  title: string;
  pageNumber: number | null;
  section: string | null;
  publicationDate: string | null;
  documentType: KnowledgeSearchResult["source"]["documentType"];
  fileName: string;
  verified: boolean;
};

export function mapKnowledgeSources(results: KnowledgeSearchResult[]): KnowledgeSource[] {
  const seen = new Set<string>();
  return results.flatMap((result) => {
    const key = `${result.documentId}:${result.pageNumber ?? ""}:${result.section ?? ""}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{
      documentId: result.documentId,
      title: result.documentTitle,
      pageNumber: result.pageNumber,
      section: result.section,
      publicationDate: result.source.publicationDate,
      documentType: result.source.documentType,
      fileName: result.source.fileName,
      verified: result.source.verified,
    }];
  });
}