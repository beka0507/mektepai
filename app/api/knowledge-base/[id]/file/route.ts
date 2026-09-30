import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { userRoles } from "@/types/auth";
import { getKnowledgeDocument } from "@/services/knowledge-base/documents";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthState();
    const requestedRole = request.headers.get("x-demo-role");
    const role = !auth.configured && userRoles.includes(requestedRole as (typeof userRoles)[number]) ? requestedRole as (typeof userRoles)[number] : auth.profile?.role;
    if (!role) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const { actor } = await resolveKnowledgeBaseActor(role);
    const { document } = await getKnowledgeDocument(actor, (await params).id);
    if (!document) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    if (!auth.configured) return NextResponse.json({ error: "DEMO_FILE_UNAVAILABLE" }, { status: 404 });
    const client = await createSupabaseServerClient();
    const { data, error } = await client!.storage.from("knowledge-base").createSignedUrl(document.storagePath, 60);
    if (error || !data) return NextResponse.json({ error: error?.message ?? "FILE_UNAVAILABLE" }, { status: 404 });
    return NextResponse.redirect(data.signedUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : 500 });
  }
}