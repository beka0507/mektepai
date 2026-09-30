import type { KnowledgeBaseActor } from "@/types/knowledge-base";
import { assertKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type KnowledgeCatalogOption = { id: string; name: string };
export type KnowledgeBaseCatalog = { subjects: KnowledgeCatalogOption[]; classes: KnowledgeCatalogOption[] };

export async function getKnowledgeBaseCatalog(actor: KnowledgeBaseActor): Promise<KnowledgeBaseCatalog> {
  const source = await assertKnowledgeBaseActor(actor);
  if (source === "demo") {
    return {
      subjects: [{ id: "demo-subject-informatics", name: "Информатика" }, { id: "demo-subject-physics", name: "Физика" }],
      classes: [{ id: "demo-class-8a", name: "8А" }, { id: "demo-class-9a", name: "9А" }],
    };
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const [subjects, classes] = await Promise.all([
    client.from("subjects").select("id,name").eq("school_id", actor.schoolId).order("name"),
    client.from("classes").select("id,name").eq("school_id", actor.schoolId).order("name"),
  ]);
  if (subjects.error || classes.error) throw new Error(subjects.error?.message ?? classes.error?.message);
  return { subjects: subjects.data ?? [], classes: classes.data ?? [] };
}