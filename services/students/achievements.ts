import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_ACHIEVEMENTS } from "@/lib/demo/student";
import type { Achievement } from "@/types/student";

export type StudentAchievementsResult = { source: "supabase" | "demo"; achievements: Achievement[] };

export async function getStudentAchievements(): Promise<StudentAchievementsResult> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.userId) return { source: "demo", achievements: DEMO_ACHIEVEMENTS };

  const client = await createSupabaseServerClient();
  if (!client) return { source: "demo", achievements: DEMO_ACHIEVEMENTS };

  const { data } = await client
    .from("achievements")
    .select("id, title, description, icon, earned_at")
    .eq("student_id", auth.userId)
    .order("earned_at", { ascending: false });

  const achievements: Achievement[] = (data ?? []).map((row: { id: string; title: string; description: string; icon: string; earned_at: string }) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon,
    earnedAt: row.earned_at,
  }));

  return { source: "supabase", achievements };
}
