import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredAssignments, saveAssignment } from "@/services/academic-store";

const createAssignmentSchema = z.object({
  title: z.string().trim().min(2).max(200),
  subject: z.string().trim().min(2).max(100),
  className: z.string().trim().min(1).max(20).default("Сынып"),
  description: z.string().trim().max(2000).default(""),
  dueAt: z.string().nullable().optional(),
});

export async function GET() {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) {
    return NextResponse.json({ source: "demo", assignments: getStoredAssignments() });
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    return NextResponse.json({ source: "demo", assignments: getStoredAssignments() });
  }

  const { data } = await client.from("assignments").select("*, subjects(name)").order("created_at", { ascending: false });
  return NextResponse.json({ source: "supabase", assignments: data });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = createAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Тапсырма өрістерін толық толтырыңыз." } }, { status: 400 });
  }

  const { title, subject, className, description, dueAt } = parsed.data;

  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "TEACHER" && auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Тапсырма жасау тек мұғалімдерге рұқсат етілген." } }, { status: 403 });
    }
  }

  if (!auth.configured) {
    const assignment = saveAssignment({
      title,
      subject,
      className,
      description,
      dueAt: dueAt || null,
      teacher: "Дана Қасымова",
    });
    return NextResponse.json({ ok: true, source: "demo", assignment });
  }

  const client = await createSupabaseServerClient();
  if (!client || !auth.profile) {
    const assignment = saveAssignment({
      title,
      subject,
      className,
      description,
      dueAt: dueAt || null,
      teacher: auth.profile ? `${auth.profile.firstName} ${auth.profile.lastName}` : "Мұғалім",
    });
    return NextResponse.json({ ok: true, source: "demo", assignment });
  }

  // Resolve class_id and subject_id for this school
  const { data: classRecord } = await client
    .from("classes")
    .select("id")
    .eq("school_id", auth.profile.schoolId)
    .eq("name", className)
    .maybeSingle();

  const { data: subjectRecord } = await client
    .from("subjects")
    .select("id")
    .eq("school_id", auth.profile.schoolId)
    .eq("name", subject)
    .maybeSingle();

  if (classRecord?.id && subjectRecord?.id) {
    const { data, error } = await client
      .from("assignments")
      .insert({
        school_id: auth.profile.schoolId,
        class_id: classRecord.id,
        subject_id: subjectRecord.id,
        teacher_id: auth.userId,
        title,
        description,
        due_at: dueAt || null,
        status: "published",
      })
      .select()
      .single();

    if (!error && data) {
      const assignment = saveAssignment({
        title,
        subject,
        className,
        description,
        dueAt: dueAt || null,
        teacher: `${auth.profile.firstName} ${auth.profile.lastName}`,
      });
      return NextResponse.json({ ok: true, source: "supabase", assignment: { ...data, ...assignment } });
    }
  }

  // Graceful fallback to memory store if school relations are not yet fully seeded
  const assignment = saveAssignment({
    title,
    subject,
    className,
    description,
    dueAt: dueAt || null,
    teacher: `${auth.profile.firstName} ${auth.profile.lastName}`,
  });
  return NextResponse.json({ ok: true, source: "demo", assignment });
}
