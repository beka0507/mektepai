import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(30).nullable().optional(),
  birthDate: z.string().trim().max(10).nullable().optional(),
});

export async function PATCH(request: Request) {
  const auth = await getAuthState();
  if (!auth.configured) {
    return NextResponse.json({ error: { code: "DEMO_MODE", message: "Supabase бапталмаған, бұл әрекет demo режимінде дерекқорға сақталмайды." } }, { status: 501 });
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
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Деректерді тексеріңіз." } }, { status: 400 });
  }

  const client = await createSupabaseServerClient();
  if (!client) return NextResponse.json({ error: { code: "DEMO_MODE", message: "Supabase бапталмаған." } }, { status: 501 });

  const { error } = await client.rpc("update_own_profile", {
    p_first_name: parsed.data.firstName,
    p_last_name: parsed.data.lastName,
    p_phone: parsed.data.phone ?? null,
    p_birth_date: parsed.data.birthDate ?? null,
  });
  if (error) return NextResponse.json({ error: { code: "UPDATE_FAILED", message: "Профильді сақтау мүмкін болмады." } }, { status: 500 });

  return NextResponse.json({ ok: true });
}
