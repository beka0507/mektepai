import type { KnowledgeFileType } from "@/types/knowledge-base";
import { chunkExtractedPages, type ChunkInput } from "@/services/knowledge-base/chunking";
import { DefaultTextExtractionProvider, normalizeExtractedText, type TextExtractionProvider } from "@/services/knowledge-base/extraction";

export async function prepareDocumentIndex(
  documentId: string,
  fileType: KnowledgeFileType,
  bytes: Uint8Array,
  extractor: TextExtractionProvider = new DefaultTextExtractionProvider(),
): Promise<ChunkInput[]> {
  const extracted = await extractor.extract(fileType, bytes);
  const pages = extracted.pages.map((page) => ({ ...page, content: normalizeExtractedText(page.content) }));
  if (!normalizeExtractedText(extracted.text) || !pages.some((page) => page.content.length > 0)) {
    throw new Error("EMPTY_EXTRACTED_TEXT");
  }
  return chunkExtractedPages(documentId, pages);
}