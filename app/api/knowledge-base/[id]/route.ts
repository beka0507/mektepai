import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { userRoles } from "@/types/auth";
import { knowledgeDocumentTypes, knowledgeDocumentVisibilities } from "@/types/knowledge-base";
import { deleteKnowledgeDocument, getKnowledgeDocument, getKnowledgeDocumentChunks, updateKnowledgeDocument, publishKnowledgeDocument, archiveKnowledgeDocument } from "@/services/knowledge-base/documents";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { reprocessKnowledgeDocument } from "@/services/knowledge-base/upload";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(), description: z.string().trim().max(2000).optional(),
  documentType: z.enum(knowledgeDocumentTypes).optional(), visibility: z.enum(knowledgeDocumentVisibilities).optional(),
  subjectId: z.string().trim().min(1).max(100).nullable().optional(), classId: z.string().trim().min(1).max(100).nullable().optional(), tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
}).strict();

async function resolveActor(request: Request) {
  const auth = await getAuthState();
  const requestedRole = request.headers.get("x-demo-role");
  const role = !auth.configured && userRoles.includes(requestedRole as (typeof userRoles)[number]) ? requestedRole as (typeof userRoles)[number] : auth.profile?.role;
  if (!role) throw new Error("UNAUTHENTICATED");
  return resolveKnowledgeBaseActor(role);
}

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const { actor, source } = await resolveActor(request);
    const { id } = await params;
    const [{ document }, chunks] = await Promise.all([getKnowledgeDocument(actor, id), getKnowledgeDocumentChunks(actor, id)]);
    if (!document) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ document, chunks, source });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message === "NOT_FOUND" ? 404 : message.startsWith("FORBIDDEN") ? 403 : 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { actor } = await resolveActor(request);
    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "INVALID_DOCUMENT_UPDATE" }, { status: 400 });
    const document = await updateKnowledgeDocument(actor, (await params).id, parsed.data);
    return NextResponse.json({ document });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : 400 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const { actor } = await resolveActor(request);
    await deleteKnowledgeDocument(actor, (await params).id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : 400 });
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { actor } = await resolveActor(request);
    const body = z.object({ action: z.enum(["publish", "archive", "reprocess"]) }).safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "INVALID_ACTION" }, { status: 400 });
    const id = (await params).id;
    const document = body.data.action === "publish" ? await publishKnowledgeDocument(actor, id)
      : body.data.action === "archive" ? await archiveKnowledgeDocument(actor, id)
        : await reprocessKnowledgeDocument(actor, id);
    return NextResponse.json({ document });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : 400 });
  }
}