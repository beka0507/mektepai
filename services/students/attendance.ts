import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_ATTENDANCE } from "@/lib/demo/student";
import type { AttendanceRecord, AttendanceStatus } from "@/types/student";

export type StudentAttendanceResult = { source: "supabase" | "demo"; records: AttendanceRecord[] };

export async function getStudentAttendance(): Promise<StudentAttendanceResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", records: DEMO_ATTENDANCE };

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", records: DEMO_ATTENDANCE };

  const { data } = await client
    .from("attendance")
    .select("id, occurred_on, status, note, subjects(name)")
    .eq("student_id", auth.userId)
    .order("occurred_on", { ascending: false });

  type AttendanceRow = { id: string; occurred_on: string; status: AttendanceStatus; note: string | null; subjects: { name?: string } | null };

  const records: AttendanceRecord[] = ((data ?? []) as AttendanceRow[]).map((row) => ({
    id: row.id,
    date: row.occurred_on,
    subject: row.subjects?.name ?? "",
    status: row.status,
    note: row.note,
  }));

  return { source: "supabase", records };
}
