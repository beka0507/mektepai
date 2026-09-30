import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import type { KnowledgeFileType } from "@/types/knowledge-base";

export type ExtractedPage = { pageNumber: number | null; content: string };
export type ExtractionResult = { text: string; pages: ExtractedPage[] };

export interface TextExtractionProvider {
  extract(fileType: KnowledgeFileType, bytes: Uint8Array): Promise<ExtractionResult>;
}

export class DefaultTextExtractionProvider implements TextExtractionProvider {
  async extract(fileType: KnowledgeFileType, bytes: Uint8Array): Promise<ExtractionResult> {
    if (fileType === "TXT" || fileType === "MD") {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return { text, pages: [{ pageNumber: null, content: text }] };
    }

    if (fileType === "DOCX") {
      const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      return { text: result.value, pages: [{ pageNumber: null, content: result.value }] };
    }

    const parser = new PDFParse({ data: bytes });
    try {
      const result = await parser.getText();
      const pages = result.pages.map((page) => ({ pageNumber: page.num, content: page.text }));
      return { text: result.text, pages };
    } finally {
      await parser.destroy();
    }
  }
}

export function normalizeExtractedText(text: string): string {
  return text.normalize("NFKC").replace(/\r\n?/g, "\n").replace(/[\t\u00a0]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}