import { getAuthState } from "@/lib/auth/server";
import type { UserRole } from "@/types/auth";

export type Actor = { schoolId: string; userId: string; role: UserRole };

export const DEMO_SCHOOL_ID = "demo-school-001";

export const demoUsers: Record<UserRole, string> = {
  STUDENT: "demo-student",
  TEACHER: "demo-teacher",
  PARENT: "demo-parent",
  DEPUTY: "demo-deputy",
  DIRECTOR: "demo-director",
};

/** Role-locked resolution: throws unless the current session (or demo fallback) matches `expectedRole`. */
export async function resolveActor(expectedRole: UserRole): Promise<{ actor: Actor; source: "demo" | "supabase" }> {
  const auth = await getAuthState();
  if (!auth.configured) {
    return { actor: { userId: demoUsers[expectedRole], schoolId: DEMO_SCHOOL_ID, role: expectedRole }, source: "demo" };
  }
  if (!auth.profile || auth.profile.role !== expectedRole) throw new Error("FORBIDDEN: actorRole");
  return { actor: { userId: auth.profile.userId, schoolId: auth.profile.schoolId, role: auth.profile.role }, source: "supabase" };
}

/** Any authenticated role is accepted; falls back to a demo actor for `preferredDemoRole` when Supabase is unconfigured. */
export async function resolveAnyActor(preferredDemoRole: UserRole): Promise<{ actor: Actor; source: "demo" | "supabase" }> {
  const auth = await getAuthState();
  if (!auth.configured) {
    return { actor: { userId: demoUsers[preferredDemoRole], schoolId: DEMO_SCHOOL_ID, role: preferredDemoRole }, source: "demo" };
  }
  if (!auth.profile) throw new Error("UNAUTHENTICATED");
  return { actor: { userId: auth.profile.userId, schoolId: auth.profile.schoolId, role: auth.profile.role }, source: "supabase" };
}

export async function assertActor(actor: Actor): Promise<"demo" | "supabase"> {
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.profile || auth.profile.userId !== actor.userId || auth.profile.schoolId !== actor.schoolId || auth.profile.role !== actor.role) {
      throw new Error("FORBIDDEN: actor");
    }
    return "supabase";
  }
  if (actor.schoolId !== DEMO_SCHOOL_ID || demoUsers[actor.role] !== actor.userId) throw new Error("FORBIDDEN: actor");
  return "demo";
}
