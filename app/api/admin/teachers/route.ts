import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import {
  assignClassTeacher,
  assignTeacherClass,
  assignTeacherSubject,
  getSchoolTeachers,
  updateTeacherStatus,
} from "@/services/schools/operations";

const teacherActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_status"),
    teacherId: z.string().min(1),
    status: z.enum(["REGISTER", "PENDING", "APPROVED", "ACTIVE"]),
  }),
  z.object({
    action: z.literal("assign_subject"),
    teacherId: z.string().min(1),
    subjectName: z.string().trim().min(2),
  }),
  z.object({
    action: z.literal("assign_class"),
    teacherId: z.string().min(1),
    className: z.string().trim().min(2),
  }),
  z.object({
    action: z.literal("assign_class_teacher"),
    teacherId: z.string().min(1),
    classId: z.string().min(1),
  }),
]);

export async function GET() {
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Рұқсат жоқ." } }, { status: 403 });
    }
  }

  return NextResponse.json({ teachers: getSchoolTeachers() });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл әрекет тек әкімшілікке рұқсат етілген." } }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = teacherActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Мәліметтер қате." } }, { status: 400 });
  }

  const data = parsed.data;

  switch (data.action) {
    case "update_status": {
      const teacher = updateTeacherStatus(data.teacherId, data.status);
      if (!teacher) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Мұғалім табылмады." } }, { status: 404 });
      return NextResponse.json({ ok: true, teacher });
    }
    case "assign_subject": {
      const teacher = assignTeacherSubject(data.teacherId, data.subjectName);
      if (!teacher) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Мұғалім табылмады." } }, { status: 404 });
      return NextResponse.json({ ok: true, teacher });
    }
    case "assign_class": {
      const teacher = assignTeacherClass(data.teacherId, data.className);
      if (!teacher) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Мұғалім табылмады." } }, { status: 404 });
      return NextResponse.json({ ok: true, teacher });
    }
    case "assign_class_teacher": {
      const res = assignClassTeacher(data.teacherId, data.classId);
      if (!res) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Мұғалім немесе сынып табылмады." } }, { status: 404 });
      return NextResponse.json({ ok: true, teacher: res.teacher, schoolClass: res.schoolClass });
    }
  }
}
