import { describe, expect, it } from "vitest";
import type { KnowledgeBaseActor, KnowledgeDocument } from "@/types/knowledge-base";
import { canAccessKnowledgeDocument } from "@/services/knowledge-base/access";
import { searchKnowledgeBase } from "@/services/knowledge-base/search";
import { uploadKnowledgeDocument } from "@/services/knowledge-base/upload";
import { buildKnowledgeContext } from "@/lib/ai/knowledge-context";

const document: KnowledgeDocument = {
  id: "document-a",
  schoolId: "school-a",
  uploadedBy: "teacher-a",
  title: "Қауіпсіздік ережесі",
  description: "",
  fileName: "rules.pdf",
  fileType: "PDF",
  fileSize: 1200,
  storagePath: "school-a/document-a/rules.pdf",
  documentType: "SCHOOL_RULE",
  status: "READY",
  visibility: "SCHOOL",
  subjectId: null,
  classId: null,
  tags: [],
  version: 1,
  createdAt: "2026-09-30T00:00:00.000Z",
  updatedAt: "2026-09-30T00:00:00.000Z",
  publishedAt: "2026-09-30T00:00:00.000Z",
};

function actor(role: KnowledgeBaseActor["role"], userId = "user-a", schoolId = "school-a"): KnowledgeBaseActor {
  return { role, userId, schoolId };
}

describe("knowledge base access", () => {
  it("keeps director-private documents inaccessible to students", () => {
    expect(canAccessKnowledgeDocument(actor("STUDENT"), { ...document, visibility: "PRIVATE" })).toBe(false);
  });

  it("does not expose another teacher's private document", () => {
    expect(canAccessKnowledgeDocument(actor("TEACHER", "teacher-b"), { ...document, visibility: "PRIVATE" })).toBe(false);
  });

  it("does not expose teacher-private material to parents", () => {
    expect(canAccessKnowledgeDocument(actor("PARENT"), { ...document, visibility: "TEACHERS" })).toBe(false);
  });

  it("isolates documents by school", () => {
    expect(canAccessKnowledgeDocument(actor("DIRECTOR", "director-a"), { ...document, schoolId: "school-b" })).toBe(false);
  });

  it("never exposes unpublished or non-ready student documents", () => {
    expect(canAccessKnowledgeDocument(actor("STUDENT"), { ...document, status: "PROCESSING" })).toBe(false);
    expect(canAccessKnowledgeDocument(actor("STUDENT"), { ...document, publishedAt: null })).toBe(false);
  });

  it("limits a teacher's private access to documents they uploaded", () => {
    const privateDocument = { ...document, visibility: "PRIVATE" as const, documentType: "SUBJECT_MATERIAL" as const };
    expect(canAccessKnowledgeDocument(actor("TEACHER", "teacher-a"), privateDocument)).toBe(true);
    expect(canAccessKnowledgeDocument(actor("TEACHER", "teacher-b"), privateDocument)).toBe(false);
  });

  it("filters private teacher materials before returning search results", async () => {
    const results = await searchKnowledgeBase({ schoolId: "demo-school-001", userId: "demo-parent", role: "PARENT", query: "Python негіздері" });
    expect(results).toEqual([]);
  });

  it("keeps temporary student uploads out of the global knowledge base", async () => {
    await expect(uploadKnowledgeDocument(actor("STUDENT", "demo-student", "demo-school-001"), {
      title: "Temporary AI file", description: "", documentType: "SUBJECT_MATERIAL", visibility: "PRIVATE",
      subjectId: null, classId: null, tags: [], fileName: "temporary.txt", mimeType: "text/plain", bytes: new Uint8Array([65]),
    })).rejects.toThrow("FORBIDDEN: uploadKnowledgeDocument");
    const results = await searchKnowledgeBase({ schoolId: "demo-school-001", userId: "demo-student", role: "STUDENT", query: "Temporary AI file" });
    expect(results).toEqual([]);
  });

  it("returns NO_VERIFIED_SCHOOL_SOURCE for demo-only citations", async () => {
    const result = await buildKnowledgeContext({ schoolId: "demo-school-001", userId: "demo-student", role: "STUDENT", query: "күн тәртібі" });
    expect(result.hasVerifiedSources).toBe(false);
    expect(result.state).toBe("NO_VERIFIED_SCHOOL_SOURCE");
    expect(result.context).toBe("");
  });
});