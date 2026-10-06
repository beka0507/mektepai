import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { MapFloor, MapPoi, PoiType } from "@/types/ecosystem";

export async function getSchoolFloors(): Promise<{ floors: MapFloor[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { floors: [], source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { floors: [], source: "demo" };

  const { data, error } = await client
    .from("map_floors")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .order("floor_number", { ascending: true });

  if (error || !data) return { floors: [], source: "supabase" };

  return {
    source: "supabase",
    floors: data.map((f) => ({
      id: f.id,
      schoolId: f.school_id,
      name: f.name,
      floorNumber: f.floor_number,
      mapData: f.map_data,
      createdAt: f.created_at,
      updatedAt: f.updated_at,
    })),
  };
}

export async function getFloorPois(floorId: string): Promise<{ pois: MapPoi[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { pois: [], source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { pois: [], source: "demo" };

  const { data, error } = await client
    .from("map_pois")
    .select("*")
    .eq("floor_id", floorId)
    .eq("school_id", auth.profile.schoolId);

  if (error || !data) return { pois: [], source: "supabase" };

  return {
    source: "supabase",
    pois: data.map((p) => ({
      id: p.id,
      schoolId: p.school_id,
      floorId: p.floor_id,
      name: p.name,
      code: p.code,
      type: p.type,
      x: Number(p.x),
      y: Number(p.y),
      width: p.width != null ? Number(p.width) : null,
      height: p.height != null ? Number(p.height) : null,
      roomId: p.room_id,
      responsibleProfileId: p.responsible_profile_id,
      equipment: Array.isArray(p.equipment) ? p.equipment : [],
      metadata: typeof p.metadata === "object" && p.metadata !== null ? p.metadata : {},
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    })),
  };
}

export async function createFloor(payload: {
  name: string;
  floorNumber: number;
  mapData?: Record<string, unknown> | null;
}): Promise<{ success: boolean; floorId?: string; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!["DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { success: false, error: "ADMIN_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data, error } = await client
    .from("map_floors")
    .insert({
      school_id: auth.profile.schoolId,
      name: payload.name.trim(),
      floor_number: payload.floorNumber,
      map_data: payload.mapData || null,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, floorId: data.id };
}

export async function createPoi(payload: {
  floorId: string;
  name: string;
  code?: string;
  type?: PoiType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  roomId?: string | null;
  responsibleProfileId?: string | null;
  equipment?: string[];
  metadata?: Record<string, unknown>;
}): Promise<{ success: boolean; poiId?: string; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (!["DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { success: false, error: "ADMIN_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data, error } = await client
    .from("map_pois")
    .insert({
      school_id: auth.profile.schoolId,
      floor_id: payload.floorId,
      name: payload.name.trim(),
      code: payload.code?.trim() || null,
      type: payload.type || "CLASSROOM",
      x: payload.x,
      y: payload.y,
      width: payload.width || null,
      height: payload.height || null,
      room_id: payload.roomId || null,
      responsible_profile_id: payload.responsibleProfileId || null,
      equipment: payload.equipment || [],
      metadata: payload.metadata || {},
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, poiId: data.id };
}

