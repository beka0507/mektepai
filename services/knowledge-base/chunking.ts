import type { DocumentChunk } from "@/types/knowledge-base";
import type { ExtractedPage } from "@/services/knowledge-base/extraction";

export type ChunkInput = Omit<DocumentChunk, "id" | "createdAt" | "embedding">;

export function chunkExtractedPages(documentId: string, pages: ExtractedPage[], maxCharacters = 1400, overlap = 160): ChunkInput[] {
  const chunks: ChunkInput[] = [];
  let chunkIndex = 0;

  for (const page of pages) {
    const lines = page.content.split("\n");
    let section: string | null = null;
    let buffer = "";

    const emit = (value: string) => {
      const content = value.trim();
      if (!content) return;
      chunks.push({
        documentId,
        chunkIndex: chunkIndex++,
        content,
        tokenCount: Math.ceil(content.length / 4),
        metadata: { pageNumber: page.pageNumber, section },
      });
    };

    for (const line of lines) {
      const heading = line.match(/^#{1,6}\s+(.+)$/u)?.[1]?.trim();
      if (heading) section = heading;
      if (line.length > maxCharacters) {
        if (buffer.trim()) emit(buffer);
        const step = Math.max(1, maxCharacters - overlap);
        for (let offset = 0; offset < line.length; offset += step) emit(line.slice(offset, offset + maxCharacters));
        buffer = "";
        continue;
      }
      const next = buffer ? `${buffer}\n${line}` : line;
      if (next.length > maxCharacters && buffer.trim()) {
        emit(buffer);
        buffer = overlap > 0 ? buffer.slice(-overlap) : "";
      }
      buffer = buffer ? `${buffer}\n${line}` : line;
    }
    if (buffer.trim()) emit(buffer);
  }

  return chunks;
}