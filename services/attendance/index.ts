import { getStoredAttendance, recordAttendanceEntry } from "@/services/academic-store";
import type { AcademicAttendance } from "@/types/academic";

export async function getStudentAttendance() {
  return { source: "demo" as const, records: getStoredAttendance() };
}

export async function getClassAttendance(classId = "class-8a") {
  return { source: "demo" as const, records: getStoredAttendance(classId) };
}

export async function recordAttendance(input: Omit<AcademicAttendance, "id">) {
  const record = recordAttendanceEntry({
    classId: input.classId,
    status: input.status,
    subject: input.subject,
    reason: input.reason ?? undefined,
    date: input.date,
  });
  return { source: "demo" as const, record };
}

export async function updateAttendance(id: string, patch: Partial<AcademicAttendance>) {
  const records = getStoredAttendance();
  const record = records.find((r) => r.id === id);
  if (record) Object.assign(record, patch);
  return { source: "demo" as const, record: record ?? null };
}

export async function getAttendanceSummary(records?: AcademicAttendance[]) {
  const list = records ?? getStoredAttendance();
  const present = list.filter((r) => r.status === "PRESENT" || r.status === "LATE").length;
  return {
    total: list.length,
    present,
    excused: list.filter((r) => r.status === "EXCUSED").length,
    absent: list.filter((r) => r.status === "ABSENT").length,
    percentage: list.length ? Math.round((present / list.length) * 100) : 100,
  };
}
