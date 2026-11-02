import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { joinClassWithCode } from "@/services/schools/operations";

const schema = z.object({ code: z.string().trim().min(3).max(30) });

export async function POST(request: Request) {
  const auth = await getAuthState();
  const studentId = auth.userId || "demo-student";
  const studentName = auth.profile ? `${auth.profile.firstName} ${auth.profile.lastName}`.trim() : "Әлихан Сейітов";

  if (auth.configured && (!auth.userId || !auth.profile || auth.profile.role !== "STUDENT")) {
    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекетке тек оқушыларға рұқсат етілген." } }, { status: 403 });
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

  if (!auth.configured) {
    const res = joinClassWithCode(studentId, studentName, parsed.data.code);
    if (!res.success) {
      return NextResponse.json({ error: { code: "JOIN_FAILED", message: res.message } }, { status: 400 });
    }
    return NextResponse.json({ ok: true, message: res.message, className: res.className });
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    const res = joinClassWithCode(studentId, studentName, parsed.data.code);
    return NextResponse.json({ ok: res.success, message: res.message, className: res.className });
  }

  const { error } = await client.rpc("join_class_by_code", { p_code: parsed.data.code });
  if (error) {
    return NextResponse.json({ error: { code: "JOIN_FAILED", message: "Код қате немесе сынып табылмады." } }, { status: 400 });
  }

  joinClassWithCode(studentId, studentName, parsed.data.code);
  return NextResponse.json({ ok: true });
}
