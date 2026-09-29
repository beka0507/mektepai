import { describe, expect, it } from "vitest";
import { POST } from "../app/api/ai/route";

let requestNumber = 0;

function makeRequest(body: unknown) {
  requestNumber += 1;
  return new Request("http://localhost/api/ai", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `test-${requestNumber}` },
    body: JSON.stringify(body),
  });
}

describe("POST /api/ai", () => {
  it("answers schedule questions from the demo schedule with a citation", async () => {
    const response = await POST(makeRequest({ message: "Ертең қандай сабақ бар?" }));
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.answer).toContain("08:00 — Математика");
    expect(result.source).toContain("демо кестесі");
  });

  it("does not invent unknown school information", async () => {
    const response = await POST(makeRequest({ message: "Директор жиналысы нешеде?" }));
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.answer).toContain("расталған жауап табылмады");
  });

  it("rejects oversized input", async () => {
    const response = await POST(makeRequest({ message: "сұрақ".repeat(101) }));
    const result = await response.json();

    expect(response.status).toBe(400);
    expect(result.error.code).toBe("VALIDATION_ERROR");
  });

  it("creates an unpublished teacher-reviewed lesson draft", async () => {
    const response = await POST(makeRequest({ mode: "studio", message: "8-сынып Python", grade: "8", subject: "Информатика", topic: "Айнымалылар", duration: 30 }));
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.answer).toContain("8-сынып · Информатика · Айнымалылар · 30 минут");
    expect(result.answer).toContain("мұғалім жоспарды тексеріп");
  });
});