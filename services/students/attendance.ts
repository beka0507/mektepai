import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStoredAttendance } from "@/services/academic-store";
import type { AttendanceRecord, AttendanceStatus } from "@/types/student";

export type StudentAttendanceResult = { source: "supabase" | "demo"; records: AttendanceRecord[] };

function getDemoStudentAttendance(): AttendanceRecord[] {
  const stored = getStoredAttendance();
  return stored.map((r) => ({
    id: r.id,
    date: r.date,
    subject: r.subject || "Информатика",
    status: (r.status === "LATE" ? "PRESENT" : r.status) as AttendanceStatus,
    note: r.reason ?? r.note ?? null,
  }));
}

export async function getStudentAttendance(studentId?: string): Promise<StudentAttendanceResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", records: getDemoStudentAttendance() };

  if (!auth.profile || (studentId && auth.profile.role !== "PARENT" && studentId !== auth.userId)) return {source:"supabase",records:[]};
  const client = await createSupabaseServerClient();
  if (!client) return {source:"supabase",records:[]};
  const target = studentId || auth.userId;
  if(auth.profile.role==="PARENT") {
    if(!studentId) return {source:"supabase",records:[]};
    const {data:link}=await client.from("parent_links").select("student_id").eq("parent_id",auth.userId).eq("student_id",target).eq("status","APPROVED").not("approved_at","is",null).maybeSingle();
    if(!link) return {source:"supabase",records:[]};
  }

  const { data } = await client
    .from("attendance")
    .select("id, occurred_on, status, note, subjects(name)")
    .eq("student_id", target)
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
