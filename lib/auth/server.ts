import type { AuthState, Profile, UserRole } from "@/types/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAuthState(): Promise<AuthState> {
  const client = await createSupabaseServerClient();
  if (!client) return { configured: false, userId: null, profile: null };

  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return { configured: true, userId: null, profile: null };

  const { data } = await client.from("profiles").select("user_id, school_id, role, first_name, last_name, preferred_language, phone, birth_date, is_active, is_teacher_approved, onboarding_required").eq("user_id", userData.user.id).maybeSingle();
  const profile = data && data.is_active && !data.onboarding_required && (data.role !== "TEACHER" || data.is_teacher_approved) ? {
    userId: data.user_id,
    schoolId: data.school_id,
    role: data.role as UserRole,
    firstName: data.first_name,
    lastName: data.last_name,
    preferredLanguage: data.preferred_language as Profile["preferredLanguage"],
    email: userData.user.email ?? "",
    phone: data.phone ?? null,
    birthDate: data.birth_date ?? null,
  } : null;

  return { configured: true, userId: userData.user.id, profile };
}

export function canAccessRole(profile: Profile | null, roles: UserRole[]) {
  return Boolean(profile && roles.includes(profile.role));
}