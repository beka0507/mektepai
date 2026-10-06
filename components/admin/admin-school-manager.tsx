"use client";

import { useState } from "react";
import { Building2, Calendar, Check, Plus, Save } from "lucide-react";
import type { AcademicYearItem, SchoolConfig, TermItem } from "@/types/operations";

export function AdminSchoolManager({
  initialSchool,
  initialYears,
  initialTerms,
}: {
  initialSchool: SchoolConfig;
  initialYears: AcademicYearItem[];
  initialTerms: TermItem[];
}) {
  const [school, setSchool] = useState<SchoolConfig>(initialSchool);
  const [years, setYears] = useState<AcademicYearItem[]>(initialYears);
  const [terms, setTerms] = useState<TermItem[]>(initialTerms);

  const [savingSchool, setSavingSchool] = useState(false);
  const [schoolMsg, setSchoolMsg] = useState<string | null>(null);

  // New Year Form
  const [newYearName, setNewYearName] = useState("");
  const [newYearStart, setNewYearStart] = useState("");
  const [newYearEnd, setNewYearEnd] = useState("");
  const [addingYear, setAddingYear] = useState(false);

  // New Term Form
  const [newTermName, setNewTermName] = useState("");
  const newTermYearId = years[0]?.id || "";
  const [newTermStart, setNewTermStart] = useState("");
  const [newTermEnd, setNewTermEnd] = useState("");
  const [addingTerm, setAddingTerm] = useState(false);

  async function handleSaveSchool(e: React.FormEvent) {
    e.preventDefault();
    setSavingSchool(true);
    setSchoolMsg(null);
    try {
      const res = await fetch("/api/admin/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_school",
          name: school.name,
          description: school.description,
          contactEmail: school.contactEmail,
          contactPhone: school.contactPhone,
          address: school.address,
        }),
      });
      const data = await res.json();
      if (res.ok && data.schoolConfig) {
        setSchool(data.schoolConfig);
        setSchoolMsg("Мектеп параметрлері сәтті жаңартылды.");
      } else {
        setSchoolMsg(data.error?.message || "Сақтау кезінде қате болды.");
      }
    } catch {
      setSchoolMsg("Желі қатесі орын алды.");
    } finally {
      setSavingSchool(false);
    }
  }

  async function handleAddYear(e: React.FormEvent) {
    e.preventDefault();
    if (!newYearName.trim()) return;
    setAddingYear(true);
    try {
      const res = await fetch("/api/admin/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_academic_year",
          name: newYearName.trim(),
          startDate: newYearStart || "2026-09-01",
          endDate: newYearEnd || "2027-05-25",
        }),
      });
      const data = await res.json();
      if (res.ok && data.academicYear) {
        setYears([data.academicYear, ...years]);
        setNewYearName("");
        setNewYearStart("");
        setNewYearEnd("");
      }
    } finally {
      setAddingYear(false);
    }
  }

  async function handleAddTerm(e: React.FormEvent) {
    e.preventDefault();
    if (!newTermName.trim()) return;
    setAddingTerm(true);
    try {
      const res = await fetch("/api/admin/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_term",
          academicYearId: newTermYearId,
          name: newTermName.trim(),
          startDate: newTermStart || "2026-09-01",
          endDate: newTermEnd || "2026-11-04",
        }),
      });
      const data = await res.json();
      if (res.ok && data.term) {
        setTerms([...terms, data.term]);
        setNewTermName("");
        setNewTermStart("");
        setNewTermEnd("");
      }
    } finally {
      setAddingTerm(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      {/* School Branding / Info */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
          <Building2 size={20} color="var(--blue, #246b78)" />
          <h2 style={{ margin: 0, fontSize: "17px" }}>Мектеп профилі және брендинг</h2>
        </div>

        {schoolMsg && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              background: schoolMsg.includes("сәтті") ? "#e8f5e9" : "#ffebee",
              color: schoolMsg.includes("сәтті") ? "#2e7d32" : "#c62828",
              fontSize: "13px",
              marginBottom: "16px",
            }}
          >
            {schoolMsg}
          </div>
        )}

        <form onSubmit={handleSaveSchool} style={{ display: "grid", gap: "14px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
              Мектептің толық атауы:
            </label>
            <input
              type="text"
              value={school.name}
              onChange={(e) => setSchool({ ...school, name: e.target.value })}
              className="chat-input"
              style={{ width: "100%" }}
              required
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
              Сипаттамасы:
            </label>
            <textarea
              value={school.description}
              onChange={(e) => setSchool({ ...school, description: e.target.value })}
              rows={2}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--line, #dce4e1)",
                background: "var(--paper, #fff)",
                color: "var(--ink, #162c37)",
                fontSize: "13px",
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Байланыс телефоны:
              </label>
              <input
                type="text"
                value={school.contactPhone}
                onChange={(e) => setSchool({ ...school, contactPhone: e.target.value })}
                className="chat-input"
                style={{ width: "100%" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Электрондық пошта (Email):
              </label>
              <input
                type="email"
                value={school.contactEmail}
                onChange={(e) => setSchool({ ...school, contactEmail: e.target.value })}
                className="chat-input"
                style={{ width: "100%" }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
              Мекенжайы:
            </label>
            <input
              type="text"
              value={school.address}
              onChange={(e) => setSchool({ ...school, address: e.target.value })}
              className="chat-input"
              style={{ width: "100%" }}
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={savingSchool}
              className="button button-blue button-small"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Save size={14} /> {savingSchool ? "Сақталуда..." : "Мектеп ақпаратын сақтау"}
            </button>
          </div>
        </form>
      </section>

      {/* Academic Years & Terms */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
        {/* Academic Years */}
        <section className="demo-panel">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <Calendar size={18} color="var(--blue, #246b78)" />
            <h3 style={{ margin: 0, fontSize: "15px" }}>Оқу жылдары</h3>
          </div>

          <div style={{ display: "grid", gap: "8px", marginBottom: "16px" }}>
            {years.map((y) => (
              <div
                key={y.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line, #dce4e1)",
                  background: y.isActive ? "rgba(36, 107, 120, 0.08)" : "transparent",
                }}
              >
                <div>
                  <b>{y.name}</b>
                  <div style={{ fontSize: "11px", color: "var(--muted, #687a7d)" }}>
                    {y.startDate} — {y.endDate}
                  </div>
                </div>
                {y.isActive && (
                  <span className="pill" style={{ background: "#e8f5e9", color: "#2e7d32", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Check size={11} /> Белсенді
                  </span>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddYear} style={{ display: "grid", gap: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600 }}>Жаңа оқу жылын қосу:</span>
            <input
              type="text"
              placeholder="Мысалы: 2027–2028"
              value={newYearName}
              onChange={(e) => setNewYearName(e.target.value)}
              className="chat-input"
              required
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <input
                type="date"
                value={newYearStart}
                onChange={(e) => setNewYearStart(e.target.value)}
                className="chat-input"
              />
              <input
                type="date"
                value={newYearEnd}
                onChange={(e) => setNewYearEnd(e.target.value)}
                className="chat-input"
              />
            </div>
            <button
              type="submit"
              disabled={addingYear}
              className="button button-dark button-small"
              style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
            >
              <Plus size={13} /> {addingYear ? "Қосылуда..." : "Оқу жылын қосу"}
            </button>
          </form>
        </section>

        {/* Terms */}
        <section className="demo-panel">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <Calendar size={18} color="var(--blue, #246b78)" />
            <h3 style={{ margin: 0, fontSize: "15px" }}>Тоқсандар (Terms)</h3>
          </div>

          <div style={{ display: "grid", gap: "8px", marginBottom: "16px" }}>
            {terms.map((t) => (
              <div
                key={t.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line, #dce4e1)",
                  background: t.isActive ? "rgba(36, 107, 120, 0.08)" : "transparent",
                }}
              >
                <div>
                  <b>{t.name}</b>
                  <div style={{ fontSize: "11px", color: "var(--muted, #687a7d)" }}>
                    {t.startDate} — {t.endDate}
                  </div>
                </div>
                {t.isActive && (
                  <span className="pill" style={{ background: "#e8f5e9", color: "#2e7d32", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Check size={11} /> Ағымдағы
                  </span>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddTerm} style={{ display: "grid", gap: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600 }}>Жаңа тоқсан қосу:</span>
            <input
              type="text"
              placeholder="Мысалы: 5-тоқсан немесе Жазғы семестр"
              value={newTermName}
              onChange={(e) => setNewTermName(e.target.value)}
              className="chat-input"
              required
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <input
                type="date"
                value={newTermStart}
                onChange={(e) => setNewTermStart(e.target.value)}
                className="chat-input"
              />
              <input
                type="date"
                value={newTermEnd}
                onChange={(e) => setNewTermEnd(e.target.value)}
                className="chat-input"
              />
            </div>
            <button
              type="submit"
              disabled={addingTerm}
              className="button button-dark button-small"
              style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
            >
              <Plus size={13} /> {addingTerm ? "Қосылуда..." : "Тоқсан қосу"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
