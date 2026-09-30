import type { KnowledgeBaseActor, KnowledgeDocument } from "@/types/knowledge-base";

const deputyDocumentTypes = new Set([
  "SCHOOL_RULE",
  "ANNOUNCEMENT",
  "POLICY",
  "FAQ",
  "EVENT",
  "GUIDE",
]);

export function canAccessKnowledgeDocument(actor: KnowledgeBaseActor, document: KnowledgeDocument): boolean {
  if (actor.schoolId !== document.schoolId) return false;

  if (actor.role === "DIRECTOR") return true;
  if (actor.role === "DEPUTY") {
    return document.visibility !== "PRIVATE" && deputyDocumentTypes.has(document.documentType);
  }

  if (actor.role === "TEACHER") {
    if (document.visibility === "PRIVATE") return document.uploadedBy === actor.userId;
    return document.documentType === "SUBJECT_MATERIAL" && document.uploadedBy === actor.userId
      || document.visibility === "SCHOOL"
      || document.visibility === "TEACHERS";
  }

  if (document.status !== "READY" || document.publishedAt === null) return false;
  if (actor.role === "STUDENT") {
    return document.visibility === "SCHOOL" || document.visibility === "STUDENTS";
  }
  return document.visibility === "SCHOOL" || document.visibility === "PARENTS";
}

export function canManageKnowledgeDocument(actor: KnowledgeBaseActor, document: KnowledgeDocument): boolean {
  if (actor.schoolId !== document.schoolId) return false;
  if (actor.role === "DIRECTOR") return true;
  if (actor.role === "DEPUTY") return document.visibility !== "PRIVATE" && deputyDocumentTypes.has(document.documentType);
  return actor.role === "TEACHER" && document.uploadedBy === actor.userId && document.documentType === "SUBJECT_MATERIAL";
}

export function canPublishKnowledgeDocument(actor: KnowledgeBaseActor): boolean {
  return actor.role === "DIRECTOR" || actor.role === "DEPUTY";
}