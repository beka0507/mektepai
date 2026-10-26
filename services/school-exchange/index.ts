import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ExchangeCategory,
  ExchangeCondition,
  ExchangeStatus,
  ExchangeType,
  SchoolExchangeItem,
} from "@/types/ecosystem";
import { getStoredExchangeItems } from "@/services/ecosystem-store";

export async function listExchangeItems(
  category?: ExchangeCategory
): Promise<{ items: SchoolExchangeItem[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    const items = getStoredExchangeItems();
    return { items: category ? items.filter((i) => i.category === category) : items, source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { items: [], source: "demo" };

  let query = client
    .from("school_exchange_items")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .in("status", ["ACTIVE", "RESERVED"])
    .order("created_at", { ascending: false });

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
      ownerProfileId: item.owner_profile_id,
      title: item.title,
      description: item.description,
      category: item.category,
      condition: item.condition,
      exchangeType: item.exchange_type,
      status: item.status,
      imageUrl: item.image_url,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    })),
  };
}

export async function createExchangeItem(payload: {
  title: string;
  description?: string;
  category?: ExchangeCategory;
  condition?: ExchangeCondition;
  exchangeType?: ExchangeType;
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
    .from("school_exchange_items")
    .insert({
      school_id: auth.profile.schoolId,
      owner_profile_id: auth.userId,
      title: payload.title.trim(),
      description: payload.description?.trim() || "",
      category: payload.category || "OTHER",
      condition: payload.condition || "GOOD",
      exchangeType: payload.exchangeType || "GIVE_AWAY",
      status: "ACTIVE",
      image_url: payload.imageUrl || null,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, itemId: data.id };
}

export async function updateExchangeItemStatus(
  itemId: string,
  newStatus: ExchangeStatus
): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data: item } = await client
    .from("school_exchange_items")
    .select("id, school_id, owner_profile_id")
    .eq("id", itemId)
    .maybeSingle();

  if (!item || item.school_id !== auth.profile.schoolId) {
    return { success: false, error: "NOT_FOUND_OR_CROSS_SCHOOL" };
  }

  const isAdmin = ["DEPUTY", "DIRECTOR"].includes(auth.profile.role);
  const isOwner = item.owner_profile_id === auth.userId;

  if (!isAdmin && !isOwner) {
    return { success: false, error: "IDOR_VIOLATION_NOT_OWNER" };
  }

  const { error } = await client
    .from("school_exchange_items")
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq("id", itemId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function deleteExchangeItem(itemId: string): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data: item } = await client
    .from("school_exchange_items")
    .select("id, school_id, owner_profile_id")
    .eq("id", itemId)
    .maybeSingle();

  if (!item || item.school_id !== auth.profile.schoolId) {
    return { success: false, error: "NOT_FOUND_OR_CROSS_SCHOOL" };
  }

  const isAdmin = ["DEPUTY", "DIRECTOR"].includes(auth.profile.role);
  const isOwner = item.owner_profile_id === auth.userId;

  if (!isAdmin && !isOwner) {
    return { success: false, error: "IDOR_VIOLATION_NOT_OWNER" };
  }

  const { error } = await client.from("school_exchange_items").delete().eq("id", itemId);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

