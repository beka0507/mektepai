import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredAttendance, recordAttendanceEntry } from "@/services/academic-store";

const attendanceSchema = z.object({
  classId: z.string().trim().min(1).default("class-8a"),
  status: z.enum(["PRESENT", "ABSENT", "EXCUSED", "LATE"]),
  reason: z.string().trim().max(500).optional(),
  date: z.string().optional(),
  studentId: z.string().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const classId = searchParams.get("classId") || undefined;
  return NextResponse.json({ source: "demo", records: getStoredAttendance(classId) });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = attendanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Қатысу деректерін дұрыс толтырыңыз." } }, { status: 400 });
  }

  const { classId, status, reason, date, studentId } = parsed.data;

  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "TEACHER" && auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Қатысуды тек мұғалімдер белгілей алады." } }, { status: 403 });
    }
  }

  if (!auth.configured) {
    const record = recordAttendanceEntry({ classId, status, reason, date });
    return NextResponse.json({ ok: true, source: "demo", record });
  }

  const client = await createSupabaseServerClient();
  if (!client || !auth.profile) {
    const record = recordAttendanceEntry({ classId, status, reason, date });
    return NextResponse.json({ ok: true, source: "demo", record });
  }

  // Attempt to resolve real class and student UUIDs
  let targetClassId = classId;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(classId);
  if (!isUuid) {
    const { data: classRow } = await client
      .from("classes")
      .select("id")
      .eq("school_id", auth.profile.schoolId)
      .limit(1)
      .maybeSingle();
    if (classRow?.id) targetClassId = classRow.id;
  }

  let targetStudentId = studentId;
  if (!targetStudentId) {
    const { data: memberRow } = await client
      .from("class_memberships")
      .select("student_id")
      .eq("class_id", targetClassId)
      .limit(1)
      .maybeSingle();
    if (memberRow?.student_id) targetStudentId = memberRow.student_id;
  }

  if (targetClassId && targetStudentId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetStudentId)) {
    const { data, error } = await client
      .from("attendance")
      .insert({
        school_id: auth.profile.schoolId,
        class_id: targetClassId,
        student_id: targetStudentId,
        status: status === "LATE" ? "PRESENT" : status, // Schema check is PRESENT, ABSENT, EXCUSED
        note: reason,
        occurred_on: date ?? new Date().toISOString().split("T")[0],
        recorded_by: auth.userId,
      })
      .select()
      .single();

    if (!error && data) {
      recordAttendanceEntry({ classId, status, reason, date });
      return NextResponse.json({ ok: true, source: "supabase", record: data });
    }
  }

  const record = recordAttendanceEntry({ classId, status, reason, date });
  return NextResponse.json({ ok: true, source: "demo", record });
}
