"use client";

import { useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import type { SubjectItem } from "@/types/operations";

export function AdminSubjectsManager({ initialSubjects }: { initialSubjects: SubjectItem[] }) {
  const [subjects, setSubjects] = useState<SubjectItem[]>(initialSubjects);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [adding, setAdding] = useState(false);

  async function handleAddSubject(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/admin/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_subject", name: name.trim(), code: code.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.subject) {
        setSubjects([data.subject, ...subjects]);
        setName("");
        setCode("");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "17px" }}>Оқу пәндері ({subjects.length})</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              Мектепте оқытылатын бекітілген пәндер мен олардың кодтары.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddSubject} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
          <input
            type="text"
            placeholder="Пән атауы (мыс: Биология)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="chat-input"
            style={{ width: "200px" }}
            required
          />
          <input
            type="text"
            placeholder="Код (мыс: BIO)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="chat-input"
            style={{ width: "120px" }}
            required
          />
          <button
            type="submit"
            disabled={adding}
            className="button button-blue button-small"
            style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
          >
            <Plus size={13} /> {adding ? "Қосылуда..." : "Пән қосу"}
          </button>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "10px" }}>
          {subjects.map((sub) => (
            <div
              key={sub.id}
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid var(--line, #dce4e1)",
                background: "var(--paper, #fff)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <BookOpen size={16} color="var(--blue, #246b78)" />
                <div>
                  <b style={{ fontSize: "13px" }}>{sub.name}</b>
                  <div style={{ fontSize: "11px", color: "var(--muted, #687a7d)" }}>Код: {sub.code}</div>
                </div>
              </div>
              <span className="pill" style={{ background: "#e8f5e9", color: "#2e7d32", fontSize: "10px" }}>
                {sub.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
