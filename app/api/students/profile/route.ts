import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_STUDENT_PROFILE } from "@/lib/demo/student";

const schema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(30).nullable().optional(),
  birthDate: z.string().trim().max(10).nullable().optional(),
});

export async function PATCH(request: Request) {
  const auth = await getAuthState();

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

  if (!auth.configured) {
    DEMO_STUDENT_PROFILE.firstName = parsed.data.firstName;
    DEMO_STUDENT_PROFILE.lastName = parsed.data.lastName;
    DEMO_STUDENT_PROFILE.phone = parsed.data.phone ?? null;
    DEMO_STUDENT_PROFILE.birthDate = parsed.data.birthDate ?? null;
    return NextResponse.json({ ok: true });
  }

  if (!auth.userId || !auth.profile || auth.profile.role !== "STUDENT") {
    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекетке рұқсат жоқ." } }, { status: 403 });
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    DEMO_STUDENT_PROFILE.firstName = parsed.data.firstName;
    DEMO_STUDENT_PROFILE.lastName = parsed.data.lastName;
    DEMO_STUDENT_PROFILE.phone = parsed.data.phone ?? null;
    DEMO_STUDENT_PROFILE.birthDate = parsed.data.birthDate ?? null;
    return NextResponse.json({ ok: true });
  }

  const { error } = await client.rpc("update_own_profile", {
    p_first_name: parsed.data.firstName,
    p_last_name: parsed.data.lastName,
    p_phone: parsed.data.phone ?? null,
    p_birth_date: parsed.data.birthDate ?? null,
  });
  if (error) return NextResponse.json({ error: { code: "UPDATE_FAILED", message: "Профильді сақтау мүмкін болмады." } }, { status: 500 });

  return NextResponse.json({ ok: true });
}
