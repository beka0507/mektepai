import { NextResponse } from "next/server";
import { getAuthState } from "@/lib/auth/server";
import { userRoles } from "@/types/auth";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { getKnowledgeBaseCatalog } from "@/services/knowledge-base/catalog";

export async function GET(request: Request) {
  try {
    const auth = await getAuthState();
    const requestedRole = request.headers.get("x-demo-role");
    const role = !auth.configured && userRoles.includes(requestedRole as (typeof userRoles)[number]) ? requestedRole as (typeof userRoles)[number] : auth.profile?.role;
    if (!role) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const { actor } = await resolveKnowledgeBaseActor(role);
    return NextResponse.json(await getKnowledgeBaseCatalog(actor));
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : 500 });
  }
}