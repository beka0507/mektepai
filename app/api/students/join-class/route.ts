import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({ code: z.string().trim().min(3).max(30) });

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (!auth.configured) {
    return NextResponse.json({ error: { code: "DEMO_MODE", message: "Supabase бапталмаған, сыныпқа қосылу demo режимінде дерекқорға сақталмайды." } }, { status: 501 });
  }
  if (!auth.userId || !auth.profile || auth.profile.role !== "STUDENT") {
    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекетке рұқсат жоқ." } }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Код 3–30 таңбадан тұруы керек." } }, { status: 400 });
  }

  const client = await createSupabaseServerClient();
  if (!client) return NextResponse.json({ error: { code: "DEMO_MODE", message: "Supabase бапталмаған." } }, { status: 501 });

  const { error } = await client.rpc("join_class_by_code", { p_code: parsed.data.code });
  if (error) return NextResponse.json({ error: { code: "JOIN_FAILED", message: "Код қате немесе сынып табылмады." } }, { status: 400 });

  return NextResponse.json({ ok: true });
}
