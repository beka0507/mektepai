import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KnowledgeDocumentDetail } from "@/components/knowledge-base/document-detail";
import { resolveKnowledgeBaseActor } from "@/services/knowledge-base/actor";
import { getKnowledgeBaseCatalog } from "@/services/knowledge-base/catalog";
import { getKnowledgeDocument, getKnowledgeDocumentChunks } from "@/services/knowledge-base/documents";
import { canManageKnowledgeDocument } from "@/services/knowledge-base/access";

export const metadata: Metadata = { title: "Құжат" };

async function loadDirectorKnowledgeDocument(id: string) {
  try {
    const { actor } = await resolveKnowledgeBaseActor("DIRECTOR");
    const [{ document }, chunks, catalog] = await Promise.all([
      getKnowledgeDocument(actor, id), getKnowledgeDocumentChunks(actor, id), getKnowledgeBaseCatalog(actor),
    ]);
    if (!document) return null;
    return { document, chunks, catalog, canManage: canManageKnowledgeDocument(actor, document) };
  } catch {
    return null;
  }
}

export default async function DirectorKnowledgeDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await loadDirectorKnowledgeDocument(id);
  if (!data) notFound();
  return <KnowledgeDocumentDetail role="DIRECTOR" document={data.document} chunks={data.chunks} catalog={data.catalog} canManage={data.canManage} />;
}