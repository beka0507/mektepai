"use client";

import { useState } from "react";
import { KeyRound, Plus, Users } from "lucide-react";
import type { SchoolClassItem } from "@/types/operations";

export function AdminClassesManager({ initialClasses }: { initialClasses: SchoolClassItem[] }) {
  const [classes, setClasses] = useState<SchoolClassItem[]>(initialClasses);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState(8);
  const [academicYear, setAcademicYear] = useState("2026–2027");

  async function handleAddClass(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/admin/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_class",
          name: name.trim(),
          gradeLevel: Number(gradeLevel),
          academicYear,
        }),
      });
      const data = await res.json();
      if (res.ok && data.class) {
        setClasses([data.class, ...classes]);
        setName("");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "17px" }}>Мектеп сыныптары ({classes.length})</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              Сыныптар тізімі, қосылу кодтары (Join Code) және сынып жетекшілері.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddClass} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Сынып атауы (мыс: 11А)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="chat-input"
            style={{ width: "160px" }}
            required
          />
          <select
            value={gradeLevel}
            onChange={(e) => setGradeLevel(Number(e.target.value))}
            className="chat-input"
            style={{ padding: "6px 10px" }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
              <option key={g} value={g}>
                {g}-сынып
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Оқу жылы"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="chat-input"
            style={{ width: "120px" }}
          />
          <button
            type="submit"
            disabled={adding}
            className="button button-blue button-small"
            style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
          >
            <Plus size={13} /> {adding ? "Қосылуда..." : "Жаңа сынып қосу"}
          </button>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "12px" }}>
          {classes.map((cls) => (
            <div
              key={cls.id}
              style={{
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid var(--line, #dce4e1)",
                background: "var(--paper, #fff)",
                display: "grid",
                gap: "8px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "18px", fontWeight: 700, color: "var(--blue, #246b78)" }}>{cls.name}</span>
                <span className="pill" style={{ background: "#e8f5e9", color: "#2e7d32", fontSize: "11px" }}>
                  {cls.status}
                </span>
              </div>

              <div style={{ fontSize: "12px", color: "var(--ink, #162c37)", display: "grid", gap: "4px" }}>
                <div><b>Оқу жылы:</b> {cls.academicYear}</div>
                <div><b>Сынып жетекшісі:</b> {cls.classTeacherName || "Бекітілмеген"}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Users size={13} color="var(--muted, #687a7d)" />
                  <span>{cls.studentCount} оқушы</span>
                </div>
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--line, #edf2f0)",
                  paddingTop: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "11px",
                }}
              >
                <span style={{ color: "var(--muted, #687a7d)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <KeyRound size={12} /> Қосылу коды:
                </span>
                <code
                  style={{
                    background: "rgba(36, 107, 120, 0.1)",
                    color: "var(--blue, #246b78)",
                    padding: "2px 6px",
                    borderRadius: "4px",
                    fontWeight: 700,
                  }}
                >
                  {cls.joinCode}
                </code>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
