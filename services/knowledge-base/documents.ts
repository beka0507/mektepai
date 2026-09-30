import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DocumentChunk, KnowledgeBaseActor, KnowledgeDocument, KnowledgeDocumentStatus, KnowledgeDocumentType, KnowledgeDocumentVisibility } from "@/types/knowledge-base";
import { assertKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { canAccessKnowledgeDocument, canManageKnowledgeDocument, canPublishKnowledgeDocument } from "@/services/knowledge-base/access";
import { deleteDemoDocument, getDemoDocument, listDemoChunks, listDemoDocuments, saveDemoDocument } from "@/services/knowledge-base/demo-store";

export type DocumentRow = {
  id: string; school_id: string; uploaded_by: string | null; title: string; description: string; file_name: string;
  file_type: KnowledgeDocument["fileType"]; file_size: number; storage_path: string; document_type: KnowledgeDocumentType;
  status: KnowledgeDocumentStatus; visibility: KnowledgeDocumentVisibility; subject_id: string | null; class_id: string | null;
  tags: string[]; version: number; created_at: string; updated_at: string; published_at: string | null;
};

export type KnowledgeDocumentFilters = {
  query?: string;
  documentType?: KnowledgeDocumentType;
  status?: KnowledgeDocumentStatus;
  visibility?: KnowledgeDocumentVisibility;
};

export type KnowledgeDocumentUpdate = {
  title?: string;
  description?: string;
  documentType?: KnowledgeDocumentType;
  visibility?: KnowledgeDocumentVisibility;
  subjectId?: string | null;
  classId?: string | null;
  tags?: string[];
};

export function documentFromRow(row: DocumentRow): KnowledgeDocument {
  return {
    id: row.id, schoolId: row.school_id, uploadedBy: row.uploaded_by, title: row.title, description: row.description,
    fileName: row.file_name, fileType: row.file_type, fileSize: Number(row.file_size), storagePath: row.storage_path,
    documentType: row.document_type, status: row.status, visibility: row.visibility, subjectId: row.subject_id,
    classId: row.class_id, tags: row.tags ?? [], version: row.version, createdAt: row.created_at,
    updatedAt: row.updated_at, publishedAt: row.published_at,
  };
}

export async function listKnowledgeDocuments(actor: KnowledgeBaseActor, filters: KnowledgeDocumentFilters = {}): Promise<{ source: "demo" | "supabase"; documents: KnowledgeDocument[] }> {
  const source = await assertKnowledgeBaseActor(actor);
  let documents: KnowledgeDocument[];
  if (source === "demo") {
    documents = listDemoDocuments().filter((document) => document.schoolId === actor.schoolId && canAccessKnowledgeDocument(actor, document));
  } else {
    const client = await createSupabaseServerClient();
    if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
    const { data, error } = await client.from("knowledge_documents").select("*").eq("school_id", actor.schoolId).order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    documents = ((data ?? []) as DocumentRow[]).map(documentFromRow).filter((document) => canAccessKnowledgeDocument(actor, document));
  }

  const query = filters.query?.trim().toLocaleLowerCase("kk");
  return {
    source,
    documents: documents.filter((document) =>
      (!query || `${document.title} ${document.description} ${document.fileName} ${document.tags.join(" ")}`.toLocaleLowerCase("kk").includes(query))
      && (!filters.documentType || document.documentType === filters.documentType)
      && (!filters.status || document.status === filters.status)
      && (!filters.visibility || document.visibility === filters.visibility),
    ),
  };
}

export async function getKnowledgeDocument(actor: KnowledgeBaseActor, id: string): Promise<{ source: "demo" | "supabase"; document: KnowledgeDocument | null }> {
  const source = await assertKnowledgeBaseActor(actor);
  let document: KnowledgeDocument | null;
  if (source === "demo") {
    document = getDemoDocument(id);
  } else {
    const client = await createSupabaseServerClient();
    if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
    const { data, error } = await client.from("knowledge_documents").select("*").eq("id", id).eq("school_id", actor.schoolId).maybeSingle();
    if (error) throw new Error(error.message);
    document = data ? documentFromRow(data as DocumentRow) : null;
  }
  return { source, document: document && canAccessKnowledgeDocument(actor, document) ? document : null };
}

export async function getKnowledgeDocumentChunks(actor: KnowledgeBaseActor, documentId: string): Promise<DocumentChunk[]> {
  const { source, document } = await getKnowledgeDocument(actor, documentId);
  if (!document) throw new Error("NOT_FOUND");
  if (source === "demo") return listDemoChunks([documentId]);
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { data, error } = await client.from("knowledge_document_chunks").select("*").eq("document_id", documentId).order("chunk_index", { ascending: true });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    id: String(row.id), documentId: String(row.document_id), chunkIndex: Number(row.chunk_index), content: String(row.content),
    tokenCount: Number(row.token_count), metadata: (row.metadata ?? {}) as DocumentChunk["metadata"], embedding: null, createdAt: String(row.created_at),
  }));
}

async function assertSchoolReference(client: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>, table: "subjects" | "classes", id: string | null, schoolId: string) {
  if (!id) return;
  const { data, error } = await client.from(table).select("id").eq("id", id).eq("school_id", schoolId).maybeSingle();
  if (error || !data) throw new Error("INVALID_SCHOOL_REFERENCE");
}

export async function updateKnowledgeDocument(actor: KnowledgeBaseActor, id: string, input: KnowledgeDocumentUpdate): Promise<KnowledgeDocument> {
  const { source, document } = await getKnowledgeDocument(actor, id);
  if (!document || !canManageKnowledgeDocument(actor, document)) throw new Error("FORBIDDEN: manageKnowledgeDocument");
  const updatedAt = new Date().toISOString();
  const next = { ...document, ...input, updatedAt };
  if (!canManageKnowledgeDocument(actor, next)) throw new Error("FORBIDDEN: manageKnowledgeDocument");
  if (source === "demo") {
    saveDemoDocument(next);
    return next;
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  await assertSchoolReference(client, "subjects", next.subjectId, actor.schoolId);
  await assertSchoolReference(client, "classes", next.classId, actor.schoolId);
  const { data, error } = await client.from("knowledge_documents").update({
    title: next.title, description: next.description, document_type: next.documentType, visibility: next.visibility,
    subject_id: next.subjectId, class_id: next.classId, tags: next.tags, updated_at: updatedAt,
  }).eq("id", id).eq("school_id", actor.schoolId).select("*").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("FORBIDDEN: updateKnowledgeDocument");
  return documentFromRow(data as DocumentRow);
}

export async function publishKnowledgeDocument(actor: KnowledgeBaseActor, id: string): Promise<KnowledgeDocument> {
  const { source, document } = await getKnowledgeDocument(actor, id);
  if (!document || !canManageKnowledgeDocument(actor, document) || !canPublishKnowledgeDocument(actor)) throw new Error("FORBIDDEN: publishSchoolDocument");
  if (document.status !== "READY") throw new Error("DOCUMENT_NOT_READY");
  const publishedAt = new Date().toISOString();
  return saveDocumentState(actor, source, { ...document, publishedAt, updatedAt: publishedAt });
}

export async function archiveKnowledgeDocument(actor: KnowledgeBaseActor, id: string): Promise<KnowledgeDocument> {
  const { source, document } = await getKnowledgeDocument(actor, id);
  if (!document || !canManageKnowledgeDocument(actor, document)) throw new Error("FORBIDDEN: archiveKnowledgeDocument");
  const updatedAt = new Date().toISOString();
  return saveDocumentState(actor, source, { ...document, status: "ARCHIVED", updatedAt });
}

async function saveDocumentState(actor: KnowledgeBaseActor, source: "demo" | "supabase", document: KnowledgeDocument): Promise<KnowledgeDocument> {
  if (source === "demo") {
    saveDemoDocument(document);
    return document;
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { data, error } = await client.from("knowledge_documents").update({ published_at: document.publishedAt, status: document.status, updated_at: document.updatedAt }).eq("id", document.id).eq("school_id", actor.schoolId).select("*").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("FORBIDDEN: updateKnowledgeDocument");
  return documentFromRow(data as DocumentRow);
}

export async function deleteKnowledgeDocument(actor: KnowledgeBaseActor, id: string): Promise<void> {
  const { source, document } = await getKnowledgeDocument(actor, id);
  if (!document || !canManageKnowledgeDocument(actor, document)) throw new Error("FORBIDDEN: deleteKnowledgeDocument");
  if (source === "demo") {
    deleteDemoDocument(id);
    return;
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { error: storageError } = await client.storage.from("knowledge-base").remove([document.storagePath]);
  if (storageError) throw new Error(storageError.message);
  const { error } = await client.from("knowledge_documents").delete().eq("id", id).eq("school_id", actor.schoolId);
  if (error) throw new Error(error.message);
}