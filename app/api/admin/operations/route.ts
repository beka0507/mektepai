import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthState } from "@/lib/auth/server";
import {
  createAcademicYear,
  createSchoolClass,
  createSchoolRoom,
  createSchoolSubject,
  createTerm,
  getAcademicYears,
  getSchoolClasses,
  getSchoolConfig,
  getSchoolRooms,
  getSchoolSubjects,
  getTerms,
  updateSchoolConfig,
} from "@/services/schools/operations";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_school"),
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().optional(),
    contactEmail: z.string().trim().email().or(z.literal("")).optional(),
    contactPhone: z.string().trim().optional(),
    address: z.string().trim().optional(),
  }),
  z.object({
    action: z.literal("create_academic_year"),
    name: z.string().trim().min(4).max(30),
    startDate: z.string().min(8),
    endDate: z.string().min(8),
    isActive: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("create_term"),
    academicYearId: z.string().min(1),
    name: z.string().trim().min(2).max(50),
    startDate: z.string().min(8),
    endDate: z.string().min(8),
    isActive: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("create_class"),
    name: z.string().trim().min(2).max(20),
    gradeLevel: z.number().int().min(1).max(12),
    academicYear: z.string().optional(),
  }),
  z.object({
    action: z.literal("create_subject"),
    name: z.string().trim().min(2).max(50),
    code: z.string().trim().min(2).max(10),
  }),
  z.object({
    action: z.literal("create_room"),
    roomNumber: z.string().trim().min(1).max(20),
    floor: z.number().int().min(-2).max(20),
    roomType: z.enum(["CLASSROOM", "LAB", "SPORTS", "HALL", "LIBRARY"]),
    capacity: z.number().int().min(1).max(500),
  }),
]);

export async function GET() {
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Рұқсат жоқ." } }, { status: 403 });
    }
  }

  return NextResponse.json({
    schoolConfig: getSchoolConfig(),
    academicYears: getAcademicYears(),
    terms: getTerms(),
    classes: getSchoolClasses(),
    subjects: getSchoolSubjects(),
    rooms: getSchoolRooms(),
  });
}

export async function POST(request: Request) {
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.userId || !auth.profile || (auth.profile.role !== "DIRECTOR" && auth.profile.role !== "DEPUTY")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Бұл операция тек мектеп әкімшілігіне рұқсат етілген." } }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Мәліметтер қате енгізілді.", details: parsed.error.format() } },
      { status: 400 }
    );
  }

  const data = parsed.data;

  switch (data.action) {
    case "update_school": {
      if (auth.configured && auth.profile?.role !== "DIRECTOR") {
        return NextResponse.json(
          { error: { code: "FORBIDDEN", message: "Мектеп паспортын тек директор өзгерте алады." } },
          { status: 403 }
        );
      }
      const updated = updateSchoolConfig({
        name: data.name,
        description: data.description ?? "",
        contactEmail: data.contactEmail ?? "",
        contactPhone: data.contactPhone ?? "",
        address: data.address ?? "",
      });
      return NextResponse.json({ ok: true, schoolConfig: updated });
    }
    case "create_academic_year": {
      const year = createAcademicYear({
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        isActive: data.isActive,
      });
      return NextResponse.json({ ok: true, academicYear: year });
    }
    case "create_term": {
      const term = createTerm({
        academicYearId: data.academicYearId,
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        isActive: data.isActive,
      });
      return NextResponse.json({ ok: true, term });
    }
    case "create_class": {
      const cls = createSchoolClass({
        name: data.name,
        gradeLevel: data.gradeLevel,
        academicYear: data.academicYear,
      });
      return NextResponse.json({ ok: true, class: cls });
    }
    case "create_subject": {
      const subj = createSchoolSubject({
        name: data.name,
        code: data.code,
      });
      return NextResponse.json({ ok: true, subject: subj });
    }
    case "create_room": {
      const room = createSchoolRoom({
        roomNumber: data.roomNumber,
        floor: data.floor,
        roomType: data.roomType,
        capacity: data.capacity,
      });
      return NextResponse.json({ ok: true, room });
    }
  }
}
