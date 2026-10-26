import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FacilityCategory, FacilityPriority, FacilityReport, FacilityStatus } from "@/types/ecosystem";
import { getStoredFacilityReports } from "@/services/ecosystem-store";

export async function listFacilityReports(): Promise<{
  reports: FacilityReport[];
  source: "supabase" | "demo";
}> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { reports: getStoredFacilityReports(), source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { reports: [], source: "demo" };

  const isAdmin = ["DEPUTY", "DIRECTOR"].includes(auth.profile.role);

  let query = client
    .from("facility_reports")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    // Normal reporters only see reports created by themselves or assigned to them
    query = query.or(`reporter_profile_id.eq.${auth.userId},assigned_to.eq.${auth.userId}`);
  }

  const { data, error } = await query;
  if (error || !data) return { reports: [], source: "supabase" };

  return {
    source: "supabase",
    reports: data.map((r) => ({
      id: r.id,
      schoolId: r.school_id,
      reporterProfileId: r.reporter_profile_id,
      roomId: r.room_id,
      title: r.title,
      description: r.description,
      category: r.category,
      priority: r.priority,
      status: r.status,
      assignedTo: r.assigned_to,
      resolutionNote: r.resolution_note,
      resolvedAt: r.resolved_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
  };
}

export async function submitFacilityReport(payload: {
  title: string;
  description?: string;
  category?: FacilityCategory;
  priority?: FacilityPriority;
  roomId?: string | null;
}): Promise<{ success: boolean; reportId?: string; error?: string }> {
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
    .from("facility_reports")
    .insert({
      school_id: auth.profile.schoolId,
      reporter_profile_id: auth.userId,
      room_id: payload.roomId || null,
      title: payload.title.trim(),
      description: payload.description?.trim() || "",
      category: payload.category || "HARDWARE",
      priority: payload.priority || "MEDIUM",
      status: "OPEN",
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, reportId: data.id };
}

export async function updateFacilityReport(
  reportId: string,
  newStatus: FacilityStatus,
  resolutionNote?: string,
  assignedTo?: string | null
): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data: report } = await client
    .from("facility_reports")
    .select("id, school_id, assigned_to")
    .eq("id", reportId)
    .maybeSingle();

  if (!report || report.school_id !== auth.profile.schoolId) {
    return { success: false, error: "NOT_FOUND_OR_CROSS_SCHOOL" };
  }

  const isAdmin = ["DEPUTY", "DIRECTOR"].includes(auth.profile.role);
  const isAssigned = report.assigned_to === auth.userId;

  if (!isAdmin && !isAssigned) {
    return { success: false, error: "UNAUTHORIZED_RESOLVE" };
  }

  const updatePayload: Record<string, unknown> = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  if (resolutionNote) updatePayload.resolution_note = resolutionNote.trim();
  if (newStatus === "RESOLVED" || newStatus === "CLOSED") {
    updatePayload.resolved_at = new Date().toISOString();
  }
  if (assignedTo !== undefined && isAdmin) {
    updatePayload.assigned_to = assignedTo;
  }

  const { error } = await client
    .from("facility_reports")
    .update(updatePayload)
    .eq("id", reportId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

