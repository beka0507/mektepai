"use client";

import { useState } from "react";
import { CheckCircle2, Clock, MessageSquare } from "lucide-react";
import type { AcademicSubmission } from "@/types/academic";

export function TeacherSubmissionsReview({
  initialSubmissions,
}: {
  initialSubmissions: AcademicSubmission[];
}) {
  const [submissions, setSubmissions] = useState<AcademicSubmission[]>(initialSubmissions);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [score, setScore] = useState<number>(90);
  const [feedback, setFeedback] = useState<string>("Өте жақсы шешім, код стилі мен түсіндірмелері сапалы жазылған.");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  async function handleGrade(submissionId: string) {
    setLoading(true);
    setStatusMessage("");
    try {
      const res = await fetch(`/api/teachers/submissions/${submissionId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score, feedback }),
      });
      const data = await res.json();
      if (res.ok && data.submission) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === submissionId ? data.submission : s))
        );
        setGradingId(null);
        setStatusMessage("Баға мен кері байланыс оқушыға және ата-анасына сәтті жіберілді!");
      } else {
        setStatusMessage(data.error?.message || "Бағалау кезінде қате орын алды.");
      }
    } catch {
      setStatusMessage("Сервермен байланыс қатесі.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="teacher-review-container">
      {statusMessage && (
        <div className="demo-note" role="status" style={{ marginBottom: "1rem" }}>
          {statusMessage}
        </div>
      )}

      {submissions.length === 0 ? (
        <p className="studio-empty">Әзірге оқушылардан жіберілген жұмыстар жоқ.</p>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {submissions.map((sub) => {
            const isGraded = sub.status === "reviewed" || sub.score !== null;
            const isEditing = gradingId === sub.id;

            return (
              <article
                key={sub.id}
                className="demo-panel"
                style={{
                  border: isGraded ? "1px solid var(--border)" : "1px solid var(--accent, #d3ed81)",
                  background: "var(--panel-bg, #ffffff)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "0.5rem",
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>
                      {sub.studentName}
                    </h3>
                    <small style={{ color: "var(--text-muted, #555)" }}>
                      Тапсырма ID: {sub.assignmentId} · {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString("kk-KZ") : "Жаңа тапсырылған"}
                    </small>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background: isGraded ? "#e8f5e9" : "#fff9c4",
                      color: isGraded ? "#2e7d32" : "#f57f17",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem",
                    }}
                  >
                    {isGraded ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                    {isGraded ? `Бағаланды: ${sub.score}%` : "Тексеруді күтуде"}
                  </span>
                </div>

                <div
                  style={{
                    background: "rgba(0, 0, 0, 0.02)",
                    padding: "0.75rem",
                    borderRadius: "6px",
                    margin: "0.5rem 0",
                    borderLeft: "3px solid #246b78",
                  }}
                >
                  <b style={{ fontSize: "0.85rem", color: "#246b78" }}>Оқушы жауабы:</b>
                  <p style={{ margin: "0.25rem 0 0", fontSize: "0.9rem", whiteSpace: "pre-wrap" }}>
                    {sub.content || "Жауап мәтіні бос немесе файл түрінде."}
                  </p>
                </div>

                {isGraded ? (
                  <div style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <MessageSquare size={14} color="#246b78" />
                      <b>Мұғалім кері байланысы:</b>
                    </div>
                    <p style={{ margin: "0.25rem 0 0", color: "var(--text-muted, #555)" }}>
                      {sub.feedback || "Пікір жазылмаған."}
                    </p>
                  </div>
                ) : (
                  <div style={{ marginTop: "0.75rem" }}>
                    {!isEditing ? (
                      <button
                        className="button button-blue"
                        type="button"
                        onClick={() => {
                          setGradingId(sub.id);
                          setScore(90);
                        }}
                      >
                        Бағалау және кері байланыс
                      </button>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleGrade(sub.id);
                        }}
                        style={{ display: "grid", gap: "0.75rem", marginTop: "0.5rem" }}
                      >
                        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                          <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                            Баға (0-100):
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={score}
                              onChange={(e) => setScore(Number(e.target.value))}
                              style={{ width: "80px", marginLeft: "0.5rem", padding: "0.25rem 0.5rem" }}
                              required
                            />
                          </label>
                          <span style={{ fontSize: "0.85rem", color: "#555" }}>
                            ҚР бағалау шәкілі: {score >= 85 ? "«5» (Өте жақсы)" : score >= 65 ? "«4» (Жақсы)" : score >= 40 ? "«3» (Қанағаттанарлық)" : "«2» (Нашар)"}
                          </span>
                        </div>

                        <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                          Формативті кері байланыс:
                          <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            rows={3}
                            style={{ width: "100%", marginTop: "0.25rem", padding: "0.5rem" }}
                            required
                          />
                        </label>

                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            className="button button-blue"
                            type="submit"
                            disabled={loading}
                          >
                            {loading ? "Сақталуда..." : "Бағаны бекіту"}
                          </button>
                          <button
                            className="button"
                            type="button"
                            onClick={() => setGradingId(null)}
                            disabled={loading}
                          >
                            Бас тарту
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
