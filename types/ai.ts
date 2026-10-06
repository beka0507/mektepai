import type { UserRole } from "@/types/auth";
import type { KnowledgeDocumentType } from "@/types/knowledge-base";

export const aiIntents = [
  "GENERAL_QUESTION",
  "SCHOOL_INFORMATION",
  "SCHEDULE_QUERY",
  "GRADE_QUERY",
  "HOMEWORK_QUERY",
  "ATTENDANCE_QUERY",
  "PROGRESS_QUERY",
  "KNOWLEDGE_BASE_QUERY",
  "AI_TUTOR",
  "TEACHER_STUDIO",
  "DOCUMENT_ANALYSIS",
  "VISION_ANALYSIS",
  "VOICE_REQUEST",
  "MAP_QUERY",
  "EVENT_QUERY",
  "UNKNOWN",
] as const;
export type AIIntent = (typeof aiIntents)[number];

export const aiAttachmentKinds = ["IMAGE", "DOCUMENT", "AUDIO"] as const;
export type AIAttachmentKind = (typeof aiAttachmentKinds)[number];

/** Attachment interface only — Vision/Voice/document upload processing is not implemented yet. */
export type AIAttachment = {
  id: string;
  kind: AIAttachmentKind;
  name: string;
  mimeType: string;
};

export type AIRequest = {
  requestId: string;
  userId: string;
  schoolId: string;
  role: UserRole;
  conversationId: string | null;
  message: string;
  attachments: AIAttachment[];
  metadata: Record<string, string | number | boolean | undefined>;
};

export type AIToneStyle = "formal" | "friendly" | "academic" | "empathetic" | "concise";

export type AIConversationSummary = { id: string; title: string; updatedAt: string };
export type AIMessageSummary = { role: "user" | "assistant"; content: string; intent: AIIntent | null; createdAt: string };

export type AIContext = {
  user: { userId: string; firstName: string; lastName: string; role: UserRole };
  school: { schoolId: string };
  role: UserRole;
  permissions: string[];
  conversation: { id: string | null; recentMessages: AIMessageSummary[] };
  academic: Record<string, unknown>;
  knowledge: { hasVerifiedSources: boolean; context: string };
  tools: string[];
  tone: AIToneStyle;
  contextText: string;
};

export const aiSourceKinds = ["KNOWLEDGE_BASE", "SCHOOL_RECORD"] as const;
export type AISourceKind = (typeof aiSourceKinds)[number];

export type AISource = {
  kind: AISourceKind;
  title: string;
  verified: boolean;
  documentId?: string;
  pageNumber?: number | null;
  section?: string | null;
  publicationDate?: string | null;
  documentType?: KnowledgeDocumentType;
  recordType?: string;
};

export const aiActionKeys = [
  "OPEN_SCHEDULE",
  "OPEN_ASSIGNMENTS",
  "OPEN_GRADES",
  "OPEN_ATTENDANCE",
  "OPEN_PROGRESS",
  "OPEN_NOTIFICATIONS",
  "OPEN_KNOWLEDGE_BASE",
  "OPEN_TEACHER_STUDIO",
  "OPEN_EVENTS",
  "OPEN_MAP",
] as const;
export type AIActionKey = (typeof aiActionKeys)[number];
export type AIAction = { key: AIActionKey; label: string; href: string };

export const safetyStates = [
  "SAFE",
  "BLOCKED",
  "NEEDS_CLARIFICATION",
  "PRIVATE_DATA_BLOCKED",
  "DANGEROUS_REQUEST",
  "ADULT_CONTENT_BLOCKED",
  "ILLEGAL_REQUEST_BLOCKED",
] as const;
export type AISafetyState = (typeof safetyStates)[number];
export type AISafetyResult = { state: AISafetyState; reason?: string; safeMessage?: string };

export type AIResponseState = "OK" | "NO_VERIFIED_SCHOOL_SOURCE" | "BLOCKED" | "NEEDS_CLARIFICATION";

export type AIResponse = {
  id: string;
  requestId: string;
  conversationId: string | null;
  message: string;
  intent: AIIntent;
  sources: AISource[];
  actions: AIAction[];
  metadata: Record<string, unknown>;
  safety: AISafetyResult;
  state: AIResponseState;
  confidence: number;
};

export const aiErrorCodes = [
  "AI_UNAUTHORIZED",
  "AI_FORBIDDEN",
  "AI_INVALID_REQUEST",
  "AI_PROVIDER_ERROR",
  "AI_TIMEOUT",
  "AI_RATE_LIMITED",
  "AI_NO_VERIFIED_SOURCE",
  "AI_SAFETY_BLOCK",
  "AI_INTERNAL_ERROR",
] as const;
export type AIErrorCode = (typeof aiErrorCodes)[number];
