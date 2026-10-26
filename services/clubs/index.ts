import { getAuthState } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Club, ClubMembership } from "@/types/ecosystem";
import {
  getStoredClubMemberships,
  getStoredClubs,
} from "@/services/ecosystem-store";

export async function getSchoolClubs(): Promise<{ clubs: Club[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile) {
    return { clubs: getStoredClubs(), source: "demo" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { clubs: [], source: "demo" };

  const { data, error } = await client
    .from("clubs")
    .select("*")
    .eq("school_id", auth.profile.schoolId)
    .eq("status", "ACTIVE")
    .order("name", { ascending: true });

  if (error || !data) return { clubs: [], source: "supabase" };

  return {
    source: "supabase",
    clubs: data.map((c) => ({
      id: c.id,
      schoolId: c.school_id,
      name: c.name,
      description: c.description,
      leaderProfileId: c.leader_profile_id,
      roomId: c.room_id,
      scheduleText: c.schedule_text,
      capacity: c.capacity,
      status: c.status,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    })),
  };
}

export async function createClub(payload: {
  name: string;
  description?: string;
  roomId?: string | null;
  scheduleText?: string;
  capacity?: number | null;
}): Promise<{ success: boolean; clubId?: string; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  // Only teachers or administrators can establish a club
  if (!["TEACHER", "DEPUTY", "DIRECTOR"].includes(auth.profile.role)) {
    return { success: false, error: "ROLE_FORBIDDEN" };
  }

  if (!payload.name || payload.name.trim().length === 0) {
    return { success: false, error: "NAME_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { data, error } = await client
    .from("clubs")
    .insert({
      school_id: auth.profile.schoolId,
      name: payload.name.trim(),
      description: payload.description?.trim() || "",
      leader_profile_id: auth.profile.role === "TEACHER" ? auth.userId : null,
      room_id: payload.roomId || null,
      schedule_text: payload.scheduleText?.trim() || "",
      capacity: payload.capacity && payload.capacity > 0 ? payload.capacity : null,
      status: "ACTIVE",
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, clubId: data.id };
}

export async function joinClub(clubId: string): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  if (auth.profile.role !== "STUDENT") {
    return { success: false, error: "ONLY_STUDENTS_JOIN_CLUBS" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  // Verify club belongs to student's school and is active
  const { data: club } = await client
    .from("clubs")
    .select("id, school_id, status")
    .eq("id", clubId)
    .maybeSingle();

  if (!club || club.school_id !== auth.profile.schoolId || club.status !== "ACTIVE") {
    return { success: false, error: "CLUB_NOT_FOUND_OR_INACTIVE" };
  }

  const { error } = await client.from("club_memberships").insert({
    club_id: clubId,
    student_id: auth.userId,
    status: "ACTIVE",
  });

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "ALREADY_MEMBER" };
    }
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function leaveClub(clubId: string): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { success: false, error: "AUTH_REQUIRED" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { success: false, error: "DATABASE_UNAVAILABLE" };

  const { error } = await client
    .from("club_memberships")
    .delete()
    .eq("club_id", clubId)
    .eq("student_id", auth.userId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function getStudentClubMemberships(
  targetStudentId?: string
): Promise<{ memberships: ClubMembership[]; source: "supabase" | "demo" }> {
  const auth = await getAuthState();
  if (!auth.configured || !auth.profile || !auth.userId) {
    return { memberships: getStoredClubMemberships(targetStudentId || "demo-student"), source: "demo" };
  }

  const studentId = targetStudentId || auth.userId;

  // IDOR protection: if requesting another student's clubs, must be parent or admin
  if (studentId !== auth.userId && !["DEPUTY", "DIRECTOR", "PARENT"].includes(auth.profile.role)) {
    return { memberships: [], source: "supabase" };
  }

  const client = await createSupabaseServerClient();
  if (!client) return { memberships: [], source: "demo" };

  const { data, error } = await client
    .from("club_memberships")
    .select("*")
    .eq("student_id", studentId);

  if (error || !data) return { memberships: [], source: "supabase" };

  return {
    source: "supabase",
    memberships: data.map((m) => ({
      id: m.id,
      clubId: m.club_id,
      studentId: m.student_id,
      status: m.status,
      joinedAt: m.joined_at,
      createdAt: m.created_at,
    })),
  };
}

