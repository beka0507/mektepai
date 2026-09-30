import { getAuthState } from "@/lib/auth/server";
import type { KnowledgeBaseActor } from "@/types/knowledge-base";
import type { UserRole } from "@/types/auth";

const demoUsers: Record<UserRole, string> = {
  STUDENT: "demo-student",
  TEACHER: "demo-teacher",
  PARENT: "demo-parent",
  DEPUTY: "demo-deputy",
  DIRECTOR: "demo-director",
};

export async function resolveKnowledgeBaseActor(expectedRole: UserRole): Promise<{ actor: KnowledgeBaseActor; source: "demo" | "supabase" }> {
  const auth = await getAuthState();
  if (!auth.configured) {
    return {
      actor: { userId: demoUsers[expectedRole], schoolId: "demo-school-001", role: expectedRole },
      source: "demo",
    };
  }
  if (!auth.profile || auth.profile.role !== expectedRole) throw new Error("FORBIDDEN: knowledgeBaseRole");
  return {
    actor: { userId: auth.profile.userId, schoolId: auth.profile.schoolId, role: auth.profile.role },
    source: "supabase",
  };
}

export async function assertKnowledgeBaseActor(actor: KnowledgeBaseActor): Promise<"demo" | "supabase"> {
  const auth = await getAuthState();
  if (auth.configured) {
    if (!auth.profile || auth.profile.userId !== actor.userId || auth.profile.schoolId !== actor.schoolId || auth.profile.role !== actor.role) {
      throw new Error("FORBIDDEN: knowledgeBaseActor");
    }
    return "supabase";
  }
  if (actor.schoolId !== "demo-school-001" || demoUsers[actor.role] !== actor.userId) throw new Error("FORBIDDEN: knowledgeBaseActor");
  return "demo";
}