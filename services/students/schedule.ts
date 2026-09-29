import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_SCHEDULE } from "@/lib/demo/student";
import type { ScheduleLesson } from "@/types/student";

export type StudentScheduleResult = { source: "supabase" | "demo"; lessons: ScheduleLesson[] };

export async function getStudentSchedule(): Promise<StudentScheduleResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", lessons: DEMO_SCHEDULE };

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", lessons: DEMO_SCHEDULE };

  const { data: membership } = await client.from("class_memberships").select("class_id").eq("student_id", auth.userId).maybeSingle();
  if (!membership) return { source: "supabase", lessons: [] };

  const { data } = await client
    .from("schedule")
    .select("id, starts_at, ends_at, room, subjects(name), profiles(first_name, last_name)")
    .eq("class_id", membership.class_id)
    .order("starts_at");

  type ScheduleRow = { id: string; starts_at: string; ends_at: string; room: string | null; subjects: { name?: string } | null; profiles: { first_name?: string; last_name?: string } | null };

  const lessons: ScheduleLesson[] = ((data ?? []) as ScheduleRow[]).map((row) => ({
    id: row.id,
    dayOfWeek: new Date(row.starts_at).getDay() || 7,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    subject: row.subjects?.name ?? "",
    teacher: row.profiles ? `${row.profiles.first_name ?? ""} ${row.profiles.last_name ?? ""}`.trim() : "",
    room: row.room ?? "",
  }));

  return { source: "supabase", lessons };
}
