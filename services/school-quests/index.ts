import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { QuestType, SchoolQuest, StudentQuest, StudentQuestStatus } from "@/types/ecosystem";
import { getStoredQuests, getStoredStudentQuests } from "@/services/ecosystem-store";

export async function listSchoolQuests(): Promise<{ quests: SchoolQuest[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { quests: getStoredQuests(), source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { quests: [], source: "demo" };

  const { data, error } = await client
    .from("school_quests")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .eq("is_active", true)
    .order("order_index", { ascending: true });

  if (error || !data) return { quests: [], source: "supabase" };

  return {
    source: "supabase",
    quests: data.map((q) => ({
      id: q.id,
      schoolId: q.school_id,
      title: q.title,
      description: q.description,
      type: q.type,
      targetPoiId: q.target_poi_id,
      orderIndex: q.order_index,
      badgeKey: q.badge_key,
      isActive: q.is_active,
      createdAt: q.created_at,
      updatedAt: q.updated_at,
    })),
  };
}

export async function getStudentQuests(
  targetStudentId?: string
): Promise<{ studentQuests: StudentQuest[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { studentQuests: getStoredStudentQuests(targetStudentId || "demo-student"), source: "demo" };
  }

  const studentId = targetStudentId || auth.userId;

  // IDOR protection: cannot inspect another student's quests unless parent or admin
  if (studentId !== auth.userId && !["DEPUTY", "DIRECTOR", "PARENT"].includes(auth.profile.role)) {
    return { studentQuests: [], source: "supabase" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { studentQuests: [], source: "demo" };

  const { data, error } = await client
    .from("student_quests")
    .select("*")
    .eq("student_profile_id", studentId);

  if (error || !data) return { studentQuests: [], source: "supabase" };

  return {
    source: "supabase",
    studentQuests: data.map((sq) => ({
      id: sq.id,
      questId: sq.quest_id,
      studentProfileId: sq.student_profile_id,
      status: sq.status,
      completedAt: sq.completed_at,
      createdAt: sq.created_at,
      updatedAt: sq.updated_at,
    })),
  };
}

export async function updateStudentQuestStatus(
  questId: string,
  newStatus: StudentQuestStatus
): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (auth.profile.role !== "STUDENT") {
    return { success: false, error: "ONLY_STUDENTS_PROGRESS_QUESTS" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  // Check if quest exists and belongs to student's school
  const { data: quest } = await client
    .from("school_quests")
    .select("id, school_id, is_active")
    .eq("id", questId)
    .maybeSingle();

  if (!quest || quest.school_id !== auth.profile.schoolId || !quest.is_active) {
    return { success: false, error: "QUEST_NOT_FOUND_OR_INACTIVE" };
  }

  const completedAt = newStatus === "COMPLETED" ? new Date().toISOString() : null;

  // Upsert student quest state strictly for auth.userId
  const { error } = await client
    .from("student_quests")
    .upsert(
      {
        quest_id: questId,
        student_profile_id: auth.userId,
        status: newStatus,
        completed_at: completedAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "quest_id,student_profile_id" }
    );

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function createSchoolQuest(payload: {
  title: string;
  description?: string;
  type?: QuestType;
  targetPoiId?: string | null;
  orderIndex?: number;
  badgeKey?: string | null;
}): Promise<{ success: boolean; questId?: string; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!["DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { success: false, error: "ADMIN_REQUIRED" };
  }

  if (!payload.title || payload.title.trim().length === 0) {
    return { success: false, error: "TITLE_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data, error } = await client
    .from("school_quests")
    .insert({
      school_id: auth.profile.schoolId,
      title: payload.title.trim(),
      description: payload.description?.trim() || "",
      type: payload.type || "EXPLORE",
      target_poi_id: payload.targetPoiId || null,
      order_index: payload.orderIndex || 0,
      badge_key: payload.badgeKey || null,
      is_active: true,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, questId: data.id };
}

