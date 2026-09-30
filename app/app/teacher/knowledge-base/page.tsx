import type { Metadata } from "next";
import { KnowledgeBaseWorkspace } from "@/components/knowledge-base/workspace";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { getKnowledgeBaseCatalog } from "@/services/knowledge-base/catalog";
import { listKnowledgeDocuments } from "@/services/knowledge-base/documents";

export const metadata: Metadata = { title: "Білім қоры" };

async function loadTeacherKnowledgeBase() {
  try {
    const { actor, source } = await resolveKnowledgeBaseActor("TEACHER");
    const [{ documents }, catalog] = await Promise.all([listKnowledgeDocuments(actor), getKnowledgeBaseCatalog(actor)]);
    return { ok: true as const, documents, source, catalog };
  } catch {
    return { ok: false as const };
  }
}

export default async function TeacherKnowledgeBasePage() {
  const data = await loadTeacherKnowledgeBase();
  if (!data.ok) {
    return <div className="knowledge-access-denied"><h1>Қолжетімділік жоқ</h1><p>Білім қорын көру үшін мұғалім аккаунтымен кіріңіз.</p></div>;
  }
  return <KnowledgeBaseWorkspace role="TEACHER" initialDocuments={data.documents} source={data.source} catalog={data.catalog} />;
}