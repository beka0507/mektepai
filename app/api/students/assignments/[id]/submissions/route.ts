import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({ content: z.string().trim().min(1).max(4000) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await getAuthState();
  if (!auth.configured) {
    return NextResponse.json({ error: { code: "DEMO_MODE", message: "Supabase бапталмаған, тапсырманы жіберу demo режимінде дерекқорға сақталмайды." } }, { status: 501 });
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
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Жауап мәтінін толтырыңыз." } }, { status: 400 });
  }

  const client = await createSupabaseServerClient();
  if (!client) return NextResponse.json({ error: { code: "DEMO_MODE", message: "Supabase бапталмаған." } }, { status: 501 });

  const { error } = await client.from("submissions").upsert({ assignment_id: id, student_id: auth.userId, content: parsed.data.content }, { onConflict: "assignment_id,student_id" });
  if (error) return NextResponse.json({ error: { code: "SUBMIT_FAILED", message: "Тапсырманы жіберу мүмкін болмады." } }, { status: 400 });

  return NextResponse.json({ ok: true });
}
