import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { userRoles } from "@/types/auth";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { searchKnowledgeBase } from "@/services/knowledge-base/search";

const schema = z.object({ query: z.string().trim().min(1).max(500), subjectId: z.string().uuid().optional(), classId: z.string().uuid().optional(), limit: z.number().int().min(1).max(20).optional() });

export async function POST(request: Request) {
  try {
    const auth = await getAuthState();
    const requestedRole = request.headers.get("x-demo-role");
    const role = !auth.configured && userRoles.includes(requestedRole as (typeof userRoles)[number]) ? requestedRole as (typeof userRoles)[number] : auth.profile?.role;
    if (!role) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const { actor } = await resolveKnowledgeBaseActor(role);
    const body = schema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "INVALID_SEARCH" }, { status: 400 });
    const results = await searchKnowledgeBase({ ...body.data, ...actor });
    return NextResponse.json({ results, source: auth.configured ? "supabase" : "demo" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    return NextResponse.json({ error: message }, { status: message.startsWith("FORBIDDEN") ? 403 : 500 });
  }
}