"use client";

import { useState } from "react";
import { Bell, Check, CheckCircle2, KeyRound, UserCheck, Users, XCircle } from "lucide-react";
import type { MyClassData } from "@/types/teacher";
import type { ParentLinkRequestItem } from "@/types/operations";

export function TeacherMyClassView({ initialData }: { initialData: MyClassData }) {
  const [data] = useState<MyClassData>(initialData);
  const [requests, setRequests] = useState<ParentLinkRequestItem[]>(initialData.parentLinkRequests || []);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleReviewRequest(requestId: string, decision: "APPROVED" | "REJECTED") {
    setActionLoading(`${requestId}-${decision}`);
    setFeedback(null);
    try {
      const res = await fetch("/api/teachers/my-class/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, decision }),
      });
      const resData = await res.json();
      if (res.ok && resData.request) {
        setRequests(requests.map((r) => (r.id === requestId ? resData.request : r)));
        setFeedback(
          decision === "APPROVED"
            ? "Ата-ананың бала байланысы сұранысы сәтті мақұлданды."
            : "Ата-ана сұранысы қабылданбады."
        );
      } else {
        setFeedback(resData.error?.message || "Қате орын алды.");
      }
    } catch {
      setFeedback("Желі қатесі.");
    } finally {
      setActionLoading(null);
    }
  }

  const pendingRequests = requests.filter((r) => r.status === "PENDING");
  const processedRequests = requests.filter((r) => r.status !== "PENDING");

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {feedback && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            background: "#e8f5e9",
            color: "#2e7d32",
            fontSize: "13px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Check size={16} /> {feedback}
        </div>
      )}

      {/* Class KPI Cards */}
      <div className="feature-cards">
        <article className="feature-card">
          <Users size={18} color="var(--blue, #246b78)" />
          <h3>Оқушылар контингенті</h3>
          <p>{data.classInfo.studentCount} оқушы тіркелген</p>
        </article>
        <article className="feature-card">
          <CheckCircle2 size={18} color="#2e7d32" />
          <h3>Қатысу көрсеткіші</h3>
          <p>96% тұрақты қатысу</p>
        </article>
        <article className="feature-card">
          <KeyRound size={18} color="var(--blue, #246b78)" />
          <h3>Сынып коды (Join Code)</h3>
          <p style={{ fontWeight: 700, letterSpacing: "1px" }}>CLASS-{data.classInfo.name}</p>
        </article>
      </div>

      {/* Parent Link Requests Queue */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "16px" }}>
              Ата-ана байланысы сұраныстары ({pendingRequests.length} күтілуде)
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              Оқушылардың ата-аналары жіберген байланыс сұраныстарын тексеру және бекіту.
            </p>
          </div>
        </div>

        {pendingRequests.length === 0 ? (
          <p style={{ fontSize: "13px", color: "var(--muted, #687a7d)", fontStyle: "italic", margin: "10px 0" }}>
            Қазіргі уақытта жаңа сұраныстар жоқ. Барлық сұраныстар өңделген.
          </p>
        ) : (
          <div style={{ display: "grid", gap: "10px", marginBottom: "16px" }}>
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                style={{
                  padding: "12px 14px",
                  borderRadius: "8px",
                  border: "1px solid #ffe082",
                  background: "#fffde7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#162c37" }}>
                    {req.parentName} <small style={{ fontWeight: 400, color: "#5d4037" }}>({req.parentEmail})</small>
                  </div>
                  <div style={{ fontSize: "12px", color: "#687a7d" }}>
                    Оқушы: <b>{req.studentName}</b> ({req.className} сыныбы) · Жіберілген:{" "}
                    {new Date(req.requestedAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => handleReviewRequest(req.id, "APPROVED")}
                    disabled={actionLoading === `${req.id}-APPROVED`}
                    className="button button-blue button-small"
                    style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: "#2e7d32" }}
                  >
                    <UserCheck size={13} /> {actionLoading === `${req.id}-APPROVED` ? "Өңделуде..." : "Қабылдау"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewRequest(req.id, "REJECTED")}
                    disabled={actionLoading === `${req.id}-REJECTED`}
                    style={{
                      background: "transparent",
                      border: "1px solid #ef5350",
                      color: "#c62828",
                      borderRadius: "6px",
                      padding: "4px 10px",
                      fontSize: "12px",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <XCircle size={13} /> Қабылдамау
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {processedRequests.length > 0 && (
          <div style={{ borderTop: "1px solid var(--line, #edf2f0)", paddingTop: "12px", marginTop: "12px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted, #687a7d)" }}>
              Өңделген сұраныстар тарихы:
            </span>
            <div style={{ display: "grid", gap: "6px", marginTop: "6px" }}>
              {processedRequests.slice(0, 3).map((req) => (
                <div
                  key={req.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    background: "rgba(0,0,0,0.02)",
                  }}
                >
                  <span>
                    {req.parentName} → {req.studentName}
                  </span>
                  <span
                    className="pill"
                    style={{
                      background: req.status === "APPROVED" ? "#e8f5e9" : "#ffebee",
                      color: req.status === "APPROVED" ? "#2e7d32" : "#c62828",
                      fontSize: "10px",
                    }}
                  >
                    {req.status === "APPROVED" ? "Мақұлданды" : "Қабылданбады"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Class Students Roster */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "16px" }}>Сынып оқушыларының тізімі</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              {data.classInfo.name} сыныбының ресми бекітілген оқушылары.
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gap: "8px" }}>
          {data.students.map((student) => (
            <div
              key={student.userId}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid var(--line, #dce4e1)",
                background: "var(--paper, #fff)",
              }}
            >
              <div>
                <b>
                  {student.firstName} {student.lastName}
                </b>
                <div style={{ fontSize: "11px", color: "var(--muted, #687a7d)" }}>
                  {student.email || `${student.userId}@mektep.kz`} · Сыныбы: {student.className || data.classInfo.name}
                </div>
              </div>
              <span className="pill" style={{ background: "#e8f5e9", color: "#2e7d32", fontSize: "11px" }}>
                Белсенді оқушы
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Class Announcements */}
      {data.announcements && data.announcements.length > 0 && (
        <section className="demo-panel">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <Bell size={16} color="var(--blue, #246b78)" />
            <h2 style={{ margin: 0, fontSize: "16px" }}>Сынып хабарландырулары</h2>
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            {data.announcements.map((ann) => (
              <div key={ann.id} className="teacher-alert">
                <b>{ann.title}</b>
                <br />
                {ann.body}
                <div style={{ marginTop: "4px", fontSize: "10px", color: "var(--muted, #687a7d)" }}>
                  {ann.author} · {new Date(ann.publishedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
