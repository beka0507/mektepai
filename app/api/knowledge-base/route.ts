import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { userRoles } from "@/types/auth";
import { listKnowledgeDocuments } from "@/services/knowledge-base/documents";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { uploadKnowledgeDocument } from "@/services/knowledge-base/upload";
import { knowledgeDocumentTypes, knowledgeDocumentVisibilities, knowledgeDocumentStatuses } from "@/types/knowledge-base";

const uploadSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(2000).default(""),
  documentType: z.enum(knowledgeDocumentTypes),
  visibility: z.enum(knowledgeDocumentVisibilities),
  subjectId: z.string().trim().min(1).max(100).nullable().default(null),
  classId: z.string().trim().min(1).max(100).nullable().default(null),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
});

async function resolveActor(request: Request) {
  const auth = await getAuthState();
  const requestedRole = request.headers.get("x-demo-role");
  const role = !auth.configured && userRoles.includes(requestedRole as (typeof userRoles)[number])
    ? requestedRole as (typeof userRoles)[number]
    : auth.profile?.role;
  if (!role) throw new Error(auth.configured ? "UNAUTHENTICATED" : "FORBIDDEN: knowledgeBaseRole");
  return resolveKnowledgeBaseActor(role);
}

export async function GET(request: Request) {
  try {
    const { actor, source } = await resolveActor(request);
    const search = new URL(request.url).searchParams;
    const status = search.get("status");
    const type = search.get("type");
    const visibility = search.get("visibility");
    const result = await listKnowledgeDocuments(actor, {
      query: search.get("q") ?? undefined,
      status: status && knowledgeDocumentStatuses.includes(status as (typeof knowledgeDocumentStatuses)[number]) ? status as (typeof knowledgeDocumentStatuses)[number] : undefined,
      documentType: type && knowledgeDocumentTypes.includes(type as (typeof knowledgeDocumentTypes)[number]) ? type as (typeof knowledgeDocumentTypes)[number] : undefined,
      visibility: visibility && knowledgeDocumentVisibilities.includes(visibility as (typeof knowledgeDocumentVisibilities)[number]) ? visibility as (typeof knowledgeDocumentVisibilities)[number] : undefined,
    });
    return NextResponse.json({ ...result, source });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : message === "UNAUTHENTICATED" ? 401 : 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { actor, source } = await resolveActor(request);
    if (actor.role !== "TEACHER" && actor.role !== "DEPUTY" && actor.role !== "DIRECTOR") {
      return NextResponse.json({ error: "FORBIDDEN: uploadKnowledgeDocument" }, { status: 403 });
    }
    const formData = await request.formData();
    const parsed = uploadSchema.safeParse({
      title: formData.get("title"), description: formData.get("description") ?? "", documentType: formData.get("documentType"),
      visibility: formData.get("visibility"), subjectId: formData.get("subjectId") || null, classId: formData.get("classId") || null,
      tags: String(formData.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean),
    });
    const file = formData.get("file");
    if (!parsed.success || !(file instanceof File)) return NextResponse.json({ error: "INVALID_UPLOAD" }, { status: 400 });
    const document = await uploadKnowledgeDocument(actor, {
      ...parsed.data,
      fileName: file.name,
      mimeType: file.type,
      bytes: new Uint8Array(await file.arrayBuffer()),
    });
    return NextResponse.json({ document, source }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = message.startsWith("FORBIDDEN") ? 403 : message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}