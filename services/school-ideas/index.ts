import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { IdeaCategory, IdeaStatus, SchoolIdea } from "@/types/ecosystem";
import { getStoredIdeas } from "@/services/ecosystem-store";

export async function listIdeas(category?: IdeaCategory): Promise<{ ideas: SchoolIdea[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    const ideas = getStoredIdeas();
    return { ideas: category ? ideas.filter((i) => i.category === category) : ideas, source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { ideas: [], source: "demo" };

  const isAdmin = ["DEPUTY", "DIRECTOR"].includes(auth.profile.role);

  let query = client
    .from("school_ideas")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    // Normal users see approved/implemented ideas or their own
    query = query.or(`status.in.(APPROVED,IMPLEMENTED),author_profile_id.eq.${auth.userId}`);
  }

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error || !data) return { ideas: [], source: "supabase" };

  return {
    source: "supabase",
    ideas: data.map((i) => ({
      id: i.id,
      schoolId: i.school_id,
      authorProfileId: i.author_profile_id,
      title: i.title,
      description: i.description,
      category: i.category,
      status: i.status,
      adminNote: isAdmin ? i.admin_note : null, // Internal admin note hidden from regular users
      reviewedBy: i.reviewed_by,
      reviewedAt: i.reviewed_at,
      createdAt: i.created_at,
      updatedAt: i.updated_at,
    })),
  };
}

export async function submitIdea(payload: {
  title: string;
  description?: string;
  category?: IdeaCategory;
}): Promise<{ success: boolean; ideaId?: string; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!payload.title || payload.title.trim().length === 0) {
    return { success: false, error: "TITLE_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data, error } = await client
    .from("school_ideas")
    .insert({
      school_id: auth.profile.schoolId,
      author_profile_id: auth.userId,
      title: payload.title.trim(),
      description: payload.description?.trim() || "",
      category: payload.category || "GENERAL",
      status: "NEW",
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, ideaId: data.id };
}

export async function reviewIdea(
  ideaId: string,
  newStatus: IdeaStatus,
  adminNote?: string
): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!["DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { success: false, error: "ADMIN_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { error } = await client
    .from("school_ideas")
    .update({
      status: newStatus,
      admin_note: adminNote?.trim() || null,
      reviewed_by: auth.userId,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", ideaId)
    .eq("school_id", auth.profile.schoolId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

