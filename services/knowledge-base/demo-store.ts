import { DEMO_KNOWLEDGE_CHUNKS, DEMO_KNOWLEDGE_DOCUMENTS } from "@/lib/demo/knowledge-base";
import type { DocumentChunk, KnowledgeDocument } from "@/types/knowledge-base";

// Next.js dev (Turbopack) can instantiate this module separately for Route Handlers vs
// Server Components. Store mutable demo state on globalThis so every module instance
// shares the same in-memory data instead of silently diverging.
type KnowledgeBaseDemoState = {
  documents: KnowledgeDocument[];
  chunks: DocumentChunk[];
  fileContents: Map<string, Uint8Array>;
};

const globalKey = Symbol.for("mektepai.knowledgeBaseDemoState");
const globalStore = globalThis as unknown as Record<symbol, KnowledgeBaseDemoState | undefined>;

function initState(): KnowledgeBaseDemoState {
  return {
    documents: DEMO_KNOWLEDGE_DOCUMENTS.map((document) => ({ ...document, tags: [...document.tags] })),
    chunks: DEMO_KNOWLEDGE_CHUNKS.map((chunk) => ({ ...chunk, metadata: { ...chunk.metadata } })),
    fileContents: new Map<string, Uint8Array>(),
  };
}

const state = globalStore[globalKey] ?? (globalStore[globalKey] = initState());

function getDocuments(): KnowledgeDocument[] {
  return state.documents;
}

function setDocuments(next: KnowledgeDocument[]): void {
  state.documents = next;
}

function getChunks(): DocumentChunk[] {
  return state.chunks;
}

function setChunks(next: DocumentChunk[]): void {
  state.chunks = next;
}

const fileContents = state.fileContents;

export function listDemoDocuments(): KnowledgeDocument[] {
  return getDocuments().map((document) => ({ ...document, tags: [...document.tags] }));
}

export function getDemoDocument(id: string): KnowledgeDocument | null {
  const document = getDocuments().find((item) => item.id === id);
  return document ? { ...document, tags: [...document.tags] } : null;
}

export function saveDemoDocument(document: KnowledgeDocument): void {
  const documents = getDocuments();
  const index = documents.findIndex((item) => item.id === document.id);
  if (index < 0) setDocuments([document, ...documents]);
  else setDocuments(documents.map((item, itemIndex) => (itemIndex === index ? document : item)));
}

export function deleteDemoDocument(id: string): void {
  setDocuments(getDocuments().filter((document) => document.id !== id));
  setChunks(getChunks().filter((chunk) => chunk.documentId !== id));
  fileContents.delete(id);
}

export function listDemoChunks(documentIds: string[]): DocumentChunk[] {
  return getChunks().filter((chunk) => documentIds.includes(chunk.documentId)).map((chunk) => ({ ...chunk, metadata: { ...chunk.metadata } }));
}

export function replaceDemoChunks(documentId: string, nextChunks: Omit<DocumentChunk, "id" | "createdAt" | "embedding">[]): void {
  const remaining = getChunks().filter((chunk) => chunk.documentId !== documentId);
  setChunks([...remaining, ...nextChunks.map((chunk) => ({ ...chunk, id: crypto.randomUUID(), createdAt: new Date().toISOString(), embedding: null }))]);
}

export function saveDemoFile(documentId: string, bytes: Uint8Array): void {
  fileContents.set(documentId, new Uint8Array(bytes));
}

export function getDemoFile(documentId: string): Uint8Array | null {
  const bytes = fileContents.get(documentId);
  return bytes ? new Uint8Array(bytes) : null;
}