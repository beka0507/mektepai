import type { AuthState, Profile, UserRole } from "@/types/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAuthState(): Promise<AuthState> {
  const client = await createSupabaseServerClient();
  if (!client) return { configured: false, userId: null, profile: null };

  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return { configured: true, userId: null, profile: null };

  const { data } = await client.from("profiles").select("user_id, school_id, role, first_name, last_name, preferred_language").eq("user_id", userData.user.id).maybeSingle();
  const profile = data ? {
    userId: data.user_id,
    schoolId: data.school_id,
    role: data.role as UserRole,
    firstName: data.first_name,
    lastName: data.last_name,
    preferredLanguage: data.preferred_language as Profile["preferredLanguage"],
  } : null;

  return { configured: true, userId: userData.user.id, profile };
}

export function canAccessRole(profile: Profile | null, roles: UserRole[]) {
  return Boolean(profile && roles.includes(profile.role));
}