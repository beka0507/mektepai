import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { saveSubmission, getStoredSubmissions } from "@/services/academic-store";

const schema = z.object({ content: z.string().trim().min(1).max(4000) });

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.userId) {
      return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Жүйеге кіріңіз." } }, { status: 401 });
    }
    if (!auth.profile || auth.profile.role !== "STUDENT") {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекетке тек оқушының рұқсаты бар." } }, { status: 403 });
    }
  }

  if (!auth.configured || !auth.userId) {
    const subs = getStoredSubmissions(id);
    const submission = subs.find((s) => s.studentId === "demo-student") || null;
    return NextResponse.json({ source: "demo", submission });
  }

  const client = await createSupabaseServerClient();
  if (!client) return NextResponse.json({error:{code:"UNAVAILABLE",message:"Дерекқор қолжетімсіз."}},{status:503});

  const { data } = await client
    .from("submissions")
    .select("*")
    .eq("assignment_id", id)
    .eq("student_id", auth.userId)
    .maybeSingle();

  return NextResponse.json({ source: "supabase", submission: data });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await getAuthState();

  if (auth.configured) {
    if (!auth.userId) {
      return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Жүйеге кіріңіз." } }, { status: 401 });
    }
    if (!auth.profile || auth.profile.role !== "STUDENT") {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекетке тек оқушының рұқсаты бар." } }, { status: 403 });
    }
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

  if (!auth.configured || !auth.userId) {
    const submission = saveSubmission({
      assignmentId: id,
      studentId: "demo-student",
      studentName: "Әлихан Сейітов",
      content: parsed.data.content,
    });
    return NextResponse.json({ ok: true, source: "demo", submission });
  }

  const client = await createSupabaseServerClient();
  if (!client) return NextResponse.json({error:{code:"UNAVAILABLE",message:"Дерекқор қолжетімсіз."}},{status:503});

  // Validate assignment exists and is accepting submissions
  const { data: assignment, error: assignErr } = await client
    .from("assignments")
    .select("id, class_id, status")
    .eq("id", id)
    .maybeSingle();

  if (assignErr || !assignment) return NextResponse.json({error:{code:"NOT_FOUND",message:"Тапсырма табылмады."}},{status:404});

  if (assignment.status !== "published") {
    return NextResponse.json({ error: { code: "ASSIGNMENT_CLOSED", message: "Бұл тапсырма қабылданбайды (мерзімі аяқталған)." } }, { status: 400 });
  }

  // Verify student is enrolled in the assigned class
  const { data: membership } = await client
    .from("class_memberships")
    .select("class_id")
    .eq("class_id", assignment.class_id)
    .eq("student_id", auth.userId)
    .maybeSingle();

  if (!membership) {
    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Сіз бұл сыныптың тапсырмасын орындай алмайсыз." } }, { status: 403 });
  }

  const { data: upserted, error } = await client.from("submissions").upsert(
    { assignment_id: id, student_id: auth.userId, content: parsed.data.content, status: "SUBMITTED" },
    { onConflict: "assignment_id,student_id" }
  ).select().single();

  if (error) {
    return NextResponse.json({ error: { code: "SUBMIT_FAILED", message: "Тапсырманы жіберу мүмкін болмады." } }, { status: 400 });
  }


  return NextResponse.json({ ok: true, source: "supabase", submission: upserted });
}
