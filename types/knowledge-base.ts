import type { UserRole } from "@/types/auth";

export const knowledgeDocumentTypes = [
  "SCHOOL_RULE",
  "ANNOUNCEMENT",
  "CURRICULUM",
  "SUBJECT_MATERIAL",
  "POLICY",
  "FAQ",
  "EVENT",
  "GUIDE",
  "OTHER",
] as const;

export const knowledgeDocumentStatuses = ["UPLOADING", "PROCESSING", "READY", "FAILED", "ARCHIVED"] as const;
export const knowledgeDocumentVisibilities = ["SCHOOL", "TEACHERS", "STUDENTS", "PARENTS", "PRIVATE"] as const;
export const knowledgeFileTypes = ["PDF", "DOCX", "TXT", "MD"] as const;

export type KnowledgeDocumentType = (typeof knowledgeDocumentTypes)[number];
export type KnowledgeDocumentStatus = (typeof knowledgeDocumentStatuses)[number];
export type KnowledgeDocumentVisibility = (typeof knowledgeDocumentVisibilities)[number];
export type KnowledgeFileType = (typeof knowledgeFileTypes)[number];

export type KnowledgeDocument = {
  id: string;
  schoolId: string;
  uploadedBy: string | null;
  title: string;
  description: string;
  fileName: string;
  fileType: KnowledgeFileType;
  fileSize: number;
  storagePath: string;
  documentType: KnowledgeDocumentType;
  status: KnowledgeDocumentStatus;
  visibility: KnowledgeDocumentVisibility;
  subjectId: string | null;
  classId: string | null;
  tags: string[];
  version: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type DocumentChunk = {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  tokenCount: number;
  metadata: Record<string, string | number | boolean | null>;
  embedding: number[] | null;
  createdAt: string;
};

export type KnowledgeBaseActor = {
  schoolId: string;
  userId: string;
  role: UserRole;
};