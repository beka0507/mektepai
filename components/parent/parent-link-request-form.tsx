"use client";

import { useState } from "react";
import { ArrowRight, Clock, Plus, Send } from "lucide-react";
import Link from "next/link";
import type { ParentChild } from "@/types/parent";

export function ParentLinkRequestForm({ initialChildren }: { initialChildren: ParentChild[] }) {
  const [children, setChildren] = useState<ParentChild[]>(initialChildren);
  const [studentIdentifier, setStudentIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!studentIdentifier.trim()) return;
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/parents/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentIdentifier: studentIdentifier.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setFeedback({ type: "success", message: data.message });
        setStudentIdentifier("");
        // Reload or update list
        if (data.request) {
          const newChild: ParentChild = {
            student: {
              userId: data.request.studentId,
              firstName: data.request.studentName.split(" ")[0] ?? "Оқушы",
              lastName: data.request.studentName.split(" ").slice(1).join(" ") ?? "",
              email: `${data.request.studentId}@mektep.kz`,
              phone: null,
              birthDate: null,
              schoolName: "Мектеп",
              className: data.request.className,
            },
            status: data.request.status,
            requestedAt: data.request.requestedAt,
          };
          setChildren([newChild, ...children.filter((c) => c.student.userId !== newChild.student.userId)]);
        }
      } else {
        setFeedback({ type: "error", message: data.error?.message || "Сұраныс жіберу сәтсіз аяқталды." });
      }
    } catch {
      setFeedback({ type: "error", message: "Желі қатесі орын алды." });
    } finally {
      setLoading(false);
    }
  }

  const approvedList = children.filter((c) => c.status === "APPROVED");
  const pendingList = children.filter((c) => c.status === "PENDING");

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {/* Approved Children Cards */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "16px" }}>Бекітілген балалар ({approvedList.length})</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              Сынып жетекшісі мақұлдаған және оқу үлгерімі қолжетімді балаларыңыз.
            </p>
          </div>
        </div>

        {approvedList.length === 0 ? (
          <p style={{ fontSize: "13px", color: "var(--muted, #687a7d)", fontStyle: "italic", margin: "10px 0" }}>
            Әзірге мақұлданған бала байланысы жоқ. Төмендегі форма арқылы сұраныс жолдаңыз.
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "12px" }}>
            {approvedList.map((child) => (
              <div
                key={child.student.userId}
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
                  <b style={{ fontSize: "15px" }}>
                    {child.student.firstName} {child.student.lastName}
                  </b>
                  <span
                    className="pill"
                    style={{ background: "#e8f5e9", color: "#2e7d32", fontSize: "10px", fontWeight: 700 }}
                  >
                    Мақұлданған
                  </span>
                </div>
                <div style={{ fontSize: "12px", color: "var(--muted, #687a7d)" }}>
                  Сыныбы: <b>{child.student.className || "8А"}</b> · {child.student.schoolName}
                </div>
                <div style={{ borderTop: "1px solid var(--line, #edf2f0)", paddingTop: "8px", marginTop: "4px" }}>
                  <Link
                    href={`/app/parent/children/${child.student.userId}`}
                    className="button button-blue button-small"
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px", width: "100%", justifyContent: "center" }}
                  >
                    Оқу нәтижелерін көру <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pending / Requested Children */}
      {pendingList.length > 0 && (
        <section className="demo-panel" style={{ borderLeft: "4px solid #fbc02d" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <Clock size={16} color="#f57f17" />
            <h3 style={{ margin: 0, fontSize: "14px", color: "#f57f17" }}>
              Қаралу үстіндегі сұраныстар ({pendingList.length})
            </h3>
          </div>
          <div style={{ display: "grid", gap: "6px" }}>
            {pendingList.map((child) => (
              <div
                key={child.student.userId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  background: "#fffde7",
                  fontSize: "12px",
                }}
              >
                <span>
                  <b>{child.student.firstName} {child.student.lastName}</b> ({child.student.className} сыныбы)
                </span>
                <span className="pill" style={{ background: "#fff9c4", color: "#f57f17", fontSize: "10px" }}>
                  Сынып жетекшісінің растауын күтуде
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* New Child Link Request Form */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
          <Plus size={18} color="var(--blue, #246b78)" />
          <h3 style={{ margin: 0, fontSize: "15px" }}>Бала байланысын қосу сұранысы</h3>
        </div>

        {feedback && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              background: feedback.type === "success" ? "#e8f5e9" : "#ffebee",
              color: feedback.type === "success" ? "#2e7d32" : "#c62828",
              fontSize: "13px",
              marginBottom: "12px",
            }}
          >
            {feedback.message}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px" }}>
          <p style={{ margin: 0, fontSize: "12px", color: "var(--muted, #687a7d)", lineHeight: 1.5 }}>
            Балаңыздың оқушы ID-ін немесе толық аты-жөнін енгізіңіз. Сұраныс сынып жетекшісіне жіберіледі.
          </p>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Мысалы: Әлихан Сейітов немесе demo-student"
              value={studentIdentifier}
              onChange={(e) => setStudentIdentifier(e.target.value)}
              className="chat-input"
              style={{ flex: "1 1 240px" }}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="button button-blue button-small"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Send size={13} /> {loading ? "Жіберілуде..." : "Сұраныс жолдау"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
