import { describe, expect, it } from "vitest";
import { chunkExtractedPages } from "@/services/knowledge-base/chunking";

describe("knowledge base chunking", () => {
  it("splits a single oversized line into bounded chunks", () => {
    const longLine = "а".repeat(5000);
    const chunks = chunkExtractedPages("document-a", [{ pageNumber: 1, content: longLine }], 1400, 160);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) expect(chunk.content.length).toBeLessThanOrEqual(1400);
    expect(chunks.every((chunk) => chunk.metadata.pageNumber === 1)).toBe(true);
  });
});
