import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LostFoundCategory, LostFoundItem, LostFoundStatus } from "@/types/ecosystem";
import { getStoredLostFoundItems } from "@/services/ecosystem-store";

export async function listLostFoundItems(
  category?: LostFoundCategory
): Promise<{ items: LostFoundItem[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    const items = getStoredLostFoundItems();
    return { items: category ? items.filter((i) => i.category === category) : items, source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { items: [], source: "demo" };

  let query = client
    .from("lost_found_items")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .order("reported_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error || !data) return { items: [], source: "supabase" };

  return {
    source: "supabase",
    items: data.map((item) => ({
      id: item.id,
      schoolId: item.school_id,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      reportedAt: item.reported_at,
      imageUrl: item.image_url,
      status: item.status,
      reportedBy: item.reported_by,
      moderatedBy: item.moderated_by,
      moderationNote: item.moderation_note,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    })),
  };
}

export async function reportLostFoundItem(payload: {
  title: string;
  description?: string;
  category?: LostFoundCategory;
  location?: string;
  imageUrl?: string | null;
}): Promise<{ success: boolean; itemId?: string; error?: string }> {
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
    .from("lost_found_items")
    .insert({
      school_id: auth.profile.schoolId,
      reported_by: auth.userId,
      title: payload.title.trim(),
      description: payload.description?.trim() || "",
      category: payload.category || "OTHER",
      location: payload.location?.trim() || "",
      image_url: payload.imageUrl || null,
      status: "OPEN",
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, itemId: data.id };
}

export async function updateLostFoundStatus(
  itemId: string,
  newStatus: LostFoundStatus,
  note?: string
): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data: item } = await client
    .from("lost_found_items")
    .select("id, school_id, reported_by")
    .eq("id", itemId)
    .maybeSingle();

  if (!item || item.school_id !== auth.profile.schoolId) {
    return { success: false, error: "NOT_FOUND_OR_CROSS_SCHOOL" };
  }

  const isAdmin = ["DEPUTY", "DIRECTOR"].includes(auth.profile.role);
  const isReporter = item.reported_by === auth.userId;

  if (!isAdmin && !isReporter) {
    return { success: false, error: "UNAUTHORIZED_MODERATION" };
  }

  const updatePayload: Record<string, unknown> = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  if (isAdmin) {
    updatePayload.moderated_by = auth.userId;
    if (note) updatePayload.moderation_note = note.trim();
  }

  const { error } = await client
    .from("lost_found_items")
    .update(updatePayload)
    .eq("id", itemId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

