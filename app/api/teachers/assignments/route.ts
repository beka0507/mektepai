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
  if (auth.configured && (!auth.userId || !auth.profile)) return NextResponse.json({error:{code:"UNAUTHENTICATED",message:"Жүйеге кіріңіз."}},{status:401});
  if (auth.configured && !["TEACHER","DIRECTOR","DEPUTY"].includes(auth.profile!.role)) return NextResponse.json({error:{code:"FORBIDDEN",message:"Рұқсат жоқ."}},{status:403});
  if (!auth.configured) {
    return NextResponse.json({ source: "demo", assignments: getStoredAssignments() });
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    return NextResponse.json({ source: "demo", assignments: getStoredAssignments() });
  }

  let query = client.from("assignments").select("*, subjects(name)").eq("school_id",auth.profile!.schoolId).order("created_at", { ascending: false });
  if(auth.profile!.role==="TEACHER") query=query.eq("teacher_id",auth.userId!);
  const { data,error } = await query;
  if(error) return NextResponse.json({error:{code:"READ_FAILED",message:"Тапсырмалар жүктелмеді."}},{status:503});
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
  if (!client || !auth.profile) return NextResponse.json({error:{code:"UNAVAILABLE",message:"Дерекқор қолжетімсіз."}},{status:503});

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
      return NextResponse.json({ ok: true, source: "supabase", assignment: data });
    }
  }

  return NextResponse.json({error:{code:"SAVE_FAILED",message:"Тапсырма сақталмады. Әкімшілік нақты сынып пен пәнді бекітуі қажет."}},{status:400});
}
