import type { DocumentChunk, KnowledgeBaseActor, KnowledgeDocument } from "@/types/knowledge-base";
import { assertKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { listDemoChunks } from "@/services/knowledge-base/demo-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canAccessKnowledgeDocument } from "@/services/knowledge-base/access";
import { listKnowledgeDocuments } from "@/services/knowledge-base/documents";

export type KnowledgeSearchResult = {
  documentId: string;
  documentTitle: string;
  chunkId: string;
  content: string;
  score: number;
  pageNumber: number | null;
  section: string | null;
  source: {
    fileName: string;
    documentType: KnowledgeDocument["documentType"];
    publicationDate: string | null;
    visibility: KnowledgeDocument["visibility"];
    verified: boolean;
  };
};

export type KnowledgeSearchInput = {
  schoolId: string;
  userId: string;
  role: KnowledgeBaseActor["role"];
  query: string;
  subjectId?: string;
  classId?: string;
  limit?: number;
};

function tokenize(value: string): string[] {
  return value.toLocaleLowerCase("kk").normalize("NFKC").match(/[\p{L}\p{N}]+/gu) ?? [];
}

export async function searchKnowledgeBase(input: KnowledgeSearchInput): Promise<KnowledgeSearchResult[]> {
  const actor = { schoolId: input.schoolId, userId: input.userId, role: input.role };
  const source = await assertKnowledgeBaseActor(actor);
  const requestedTokens = [...new Set(tokenize(input.query))];
  if (requestedTokens.length === 0) return [];

  const { documents } = await listKnowledgeDocuments(actor);
  const eligible = documents.filter((document) =>
    document.status === "READY"
    && (!input.subjectId || document.subjectId === input.subjectId)
    && (!input.classId || document.classId === input.classId)
    && canAccessKnowledgeDocument(actor, document),
  );
  if (eligible.length === 0) return [];

  let chunks: DocumentChunk[];
  if (source === "demo") {
    chunks = listDemoChunks(eligible.map((document) => document.id));
  } else {
    const client = await createSupabaseServerClient();
    if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
    const { data, error } = await client.from("knowledge_document_chunks").select("*").in("document_id", eligible.map((document) => document.id));
    if (error) throw new Error(error.message);
    chunks = ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id), documentId: String(row.document_id), chunkIndex: Number(row.chunk_index), content: String(row.content),
      tokenCount: Number(row.token_count), metadata: (row.metadata ?? {}) as DocumentChunk["metadata"], embedding: null, createdAt: String(row.created_at),
    }));
  }

  const byId = new Map(eligible.map((document) => [document.id, document]));
  const ranked = chunks.flatMap((chunk) => {
    const document = byId.get(chunk.documentId);
    if (!document || !canAccessKnowledgeDocument(actor, document)) return [];
    const words = tokenize(chunk.content);
    const wordSet = new Set(words);
    const matched = requestedTokens.filter((token) => wordSet.has(token));
    if (matched.length === 0) return [];
    const score = Number((matched.length / requestedTokens.length + matched.length / Math.max(words.length, 1) * 0.2).toFixed(4));
    const pageNumber = chunk.metadata.pageNumber;
    const section = chunk.metadata.section;
    return [{
      documentId: document.id,
      documentTitle: document.title,
      chunkId: chunk.id,
      content: chunk.content,
      score,
      pageNumber: typeof pageNumber === "number" ? pageNumber : null,
      section: typeof section === "string" ? section : null,
      source: {
        fileName: document.fileName,
        documentType: document.documentType,
        publicationDate: document.publishedAt,
        visibility: document.visibility,
        verified: source === "supabase" && document.publishedAt !== null,
      },
    }];
  });

  const limit = Math.min(20, Math.max(1, Math.trunc(input.limit ?? 5)));
  return ranked.sort((left, right) => right.score - left.score).slice(0, limit);
}