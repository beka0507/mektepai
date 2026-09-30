import type { KnowledgeBaseActor, KnowledgeDocument, KnowledgeDocumentType, KnowledgeDocumentVisibility } from "@/types/knowledge-base";
import { assertKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { canManageKnowledgeDocument } from "@/services/knowledge-base/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { replaceDemoChunks, saveDemoDocument, saveDemoFile } from "@/services/knowledge-base/demo-store";
import { prepareDocumentIndex } from "@/services/knowledge-base/index";
import type { DocumentRow } from "@/services/knowledge-base/documents";
import { documentFromRow } from "@/services/knowledge-base/documents";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const acceptedTypes = {
  pdf: { type: "PDF", mime: "application/pdf" },
  docx: { type: "DOCX", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  txt: { type: "TXT", mime: "text/plain" },
  md: { type: "MD", mime: "text/markdown" },
} as const;

export type KnowledgeUploadInput = {
  title: string;
  description: string;
  documentType: KnowledgeDocumentType;
  visibility: KnowledgeDocumentVisibility;
  subjectId: string | null;
  classId: string | null;
  tags: string[];
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
};

export function validateKnowledgeUpload(input: Pick<KnowledgeUploadInput, "fileName" | "mimeType" | "bytes">) {
  const extension = input.fileName.split(".").pop()?.toLocaleLowerCase("en");
  if (!extension || !(extension in acceptedTypes)) throw new Error("UNSUPPORTED_FILE_TYPE");
  const definition = acceptedTypes[extension as keyof typeof acceptedTypes];
  if (input.mimeType && input.mimeType !== "application/octet-stream" && input.mimeType !== definition.mime) throw new Error("FILE_TYPE_MISMATCH");
  if (input.bytes.byteLength === 0 || input.bytes.byteLength > MAX_FILE_SIZE) throw new Error("INVALID_FILE_SIZE");
  if (definition.type === "PDF" && new TextDecoder().decode(input.bytes.slice(0, 5)) !== "%PDF-") throw new Error("INVALID_FILE_CONTENT");
  if (definition.type === "DOCX" && (input.bytes[0] !== 0x50 || input.bytes[1] !== 0x4b)) throw new Error("INVALID_FILE_CONTENT");
  if (definition.type === "TXT" || definition.type === "MD") {
    try { new TextDecoder("utf-8", { fatal: true }).decode(input.bytes); }
    catch { throw new Error("INVALID_FILE_CONTENT"); }
  }
  return definition.type;
}

function cleanFileName(fileName: string): string {
  return fileName.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu, "-").replace(/^-+|-+$/gu, "").slice(0, 140) || "document";
}

export async function uploadKnowledgeDocument(actor: KnowledgeBaseActor, input: KnowledgeUploadInput): Promise<KnowledgeDocument> {
  const source = await assertKnowledgeBaseActor(actor);
  if (!(actor.role === "TEACHER" || actor.role === "DEPUTY" || actor.role === "DIRECTOR")) throw new Error("FORBIDDEN: uploadKnowledgeDocument");
  const fileType = validateKnowledgeUpload(input);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const storagePath = `${actor.schoolId}/${id}/${cleanFileName(input.fileName)}`;
  const document: KnowledgeDocument = {
    id, schoolId: actor.schoolId, uploadedBy: actor.userId, title: input.title.trim(), description: input.description.trim(),
    fileName: cleanFileName(input.fileName), fileType, fileSize: input.bytes.byteLength, storagePath,
    documentType: input.documentType, status: "UPLOADING", visibility: input.visibility, subjectId: input.subjectId,
    classId: input.classId, tags: input.tags.map((tag) => tag.trim()).filter(Boolean).slice(0, 20), version: 1,
    createdAt, updatedAt: createdAt, publishedAt: null,
  };

  if (source === "demo") {
    if (!canManageKnowledgeDocument(actor, document)) throw new Error("FORBIDDEN: uploadKnowledgeDocument");
    saveDemoDocument(document);
    saveDemoFile(id, input.bytes);
    return processDocument(actor, document, source, input.bytes);
  }

  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  if (input.subjectId) await assertSchoolReference(client, "subjects", input.subjectId, actor.schoolId);
  if (input.classId) await assertSchoolReference(client, "classes", input.classId, actor.schoolId);
  const { data: inserted, error: insertError } = await client.from("knowledge_documents").insert({
    id, school_id: actor.schoolId, uploaded_by: actor.userId, title: document.title, description: document.description,
    file_name: document.fileName, file_type: document.fileType, file_size: document.fileSize, storage_path: storagePath,
    document_type: document.documentType, status: "UPLOADING", visibility: document.visibility, subject_id: document.subjectId,
    class_id: document.classId, tags: document.tags, version: document.version,
  }).select("*").single();
  if (insertError || !inserted) throw new Error(insertError?.message ?? "DOCUMENT_CREATE_FAILED");

  const { error: uploadError } = await client.storage.from("knowledge-base").upload(storagePath, input.bytes, {
    contentType: input.mimeType || acceptedTypes[fileType.toLocaleLowerCase() as keyof typeof acceptedTypes].mime,
    upsert: false,
  });
  if (uploadError) {
    await client.from("knowledge_documents").update({ status: "FAILED", updated_at: new Date().toISOString() }).eq("id", id);
    throw new Error(uploadError.message);
  }
  return processDocument(actor, documentFromRow(inserted as DocumentRow), source, input.bytes);
}

async function processDocument(actor: KnowledgeBaseActor, document: KnowledgeDocument, source: "demo" | "supabase", bytes: Uint8Array): Promise<KnowledgeDocument> {
  const startedAt = new Date().toISOString();
  if (source === "demo") {
    document = { ...document, status: "PROCESSING", updatedAt: startedAt };
    saveDemoDocument(document);
  } else {
    const client = await createSupabaseServerClient();
    if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
    const { error } = await client.from("knowledge_documents").update({ status: "PROCESSING", updated_at: startedAt }).eq("id", document.id).eq("school_id", actor.schoolId);
    if (error) throw new Error(error.message);
  }

  try {
    const chunks = await prepareDocumentIndex(document.id, document.fileType, bytes);
    if (source === "demo") {
      replaceDemoChunks(document.id, chunks);
      document = { ...document, status: "READY", updatedAt: new Date().toISOString() };
      saveDemoDocument(document);
      return document;
    }

    const client = await createSupabaseServerClient();
    if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
    const { error: deleteError } = await client.from("knowledge_document_chunks").delete().eq("document_id", document.id);
    if (deleteError) throw new Error(deleteError.message);
    const chunkRows = chunks.map((chunk) => ({
      document_id: chunk.documentId, chunk_index: chunk.chunkIndex, content: chunk.content,
      token_count: chunk.tokenCount, metadata: chunk.metadata,
    }));
    const { error: insertError } = await client.from("knowledge_document_chunks").insert(chunkRows);
    if (insertError) throw new Error(insertError.message);
    const finishedAt = new Date().toISOString();
    const { data, error } = await client.from("knowledge_documents").update({ status: "READY", updated_at: finishedAt }).eq("id", document.id).eq("school_id", actor.schoolId).select("*").single();
    if (error || !data) throw new Error(error?.message ?? "DOCUMENT_INDEX_FAILED");
    return documentFromRow(data as DocumentRow);
  } catch (error) {
    const failedAt = new Date().toISOString();
    if (source === "demo") {
      document = { ...document, status: "FAILED", updatedAt: failedAt };
      saveDemoDocument(document);
    } else {
      const client = await createSupabaseServerClient();
      if (client) await client.from("knowledge_documents").update({ status: "FAILED", updated_at: failedAt }).eq("id", document.id).eq("school_id", actor.schoolId);
    }
    throw error;
  }
}

async function assertSchoolReference(client: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>, table: "subjects" | "classes", id: string, schoolId: string) {
  const { data, error } = await client.from(table).select("id").eq("id", id).eq("school_id", schoolId).maybeSingle();
  if (error || !data) throw new Error("INVALID_SCHOOL_REFERENCE");
}

export async function reprocessKnowledgeDocument(actor: KnowledgeBaseActor, id: string): Promise<KnowledgeDocument> {
  const source = await assertKnowledgeBaseActor(actor);
  const { getKnowledgeDocument } = await import("@/services/knowledge-base/documents");
  const { document } = await getKnowledgeDocument(actor, id);
  if (!document || !canManageKnowledgeDocument(actor, document)) throw new Error("FORBIDDEN: reprocessKnowledgeDocument");

  let bytes: Uint8Array | null;
  if (source === "demo") {
    const { getDemoFile } = await import("@/services/knowledge-base/demo-store");
    bytes = getDemoFile(id);
  } else {
    const client = await createSupabaseServerClient();
    if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
    const { data, error } = await client.storage.from("knowledge-base").download(document.storagePath);
    if (error || !data) throw new Error(error?.message ?? "FILE_NOT_FOUND");
    bytes = new Uint8Array(await data.arrayBuffer());
  }
  if (!bytes) throw new Error("FILE_NOT_FOUND");
  return processDocument(actor, { ...document, status: "PROCESSING" }, source, bytes);
}