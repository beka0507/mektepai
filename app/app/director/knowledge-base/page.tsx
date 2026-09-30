import type { Metadata } from "next";
import { KnowledgeBaseWorkspace } from "@/components/knowledge-base/workspace";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { getKnowledgeBaseCatalog } from "@/services/knowledge-base/catalog";
import { listKnowledgeDocuments } from "@/services/knowledge-base/documents";

export const metadata: Metadata = { title: "Білім қоры" };

async function loadDirectorKnowledgeBase() {
  try {
    const { actor, source } = await resolveKnowledgeBaseActor("DIRECTOR");
    const [{ documents }, catalog] = await Promise.all([listKnowledgeDocuments(actor), getKnowledgeBaseCatalog(actor)]);
    return { ok: true as const, documents, source, catalog };
  } catch {
    return { ok: false as const };
  }
}

export default async function DirectorKnowledgeBasePage() {
  const data = await loadDirectorKnowledgeBase();
  if (!data.ok) {
    return <div className="knowledge-access-denied"><h1>Қолжетімділік жоқ</h1><p>Білім қорын көру үшін директор аккаунтымен кіріңіз.</p></div>;
  }
  return <KnowledgeBaseWorkspace role="DIRECTOR" initialDocuments={data.documents} source={data.source} catalog={data.catalog} />;
}