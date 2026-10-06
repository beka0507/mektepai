"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import type { SchoolAnnouncement } from "@/services/academic-store";

export function AdminAnnouncementsManager({
  initialAnnouncements,
  authorRole,
}: {
  initialAnnouncements: SchoolAnnouncement[];
  authorRole: "DIRECTOR" | "DEPUTY";
}) {
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>(initialAnnouncements);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<"ALL" | "TEACHERS" | "STUDENTS" | "PARENTS" | "CLASS">("ALL");
  const [className, setClassName] = useState("8А");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const audienceLabels = {
    ALL: "Барлық мектеп (Мұғалімдер, Оқушылар, Ата-аналар)",
    TEACHERS: "Тек мұғалімдер",
    STUDENTS: "Тек оқушылар",
    PARENTS: "Тек ата-аналар",
    CLASS: "Жеке сынып",
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          audience,
          className: audience === "CLASS" ? className : undefined,
          author: authorRole === "DIRECTOR" ? "Мектеп директоры" : "Оқу ісі меңгерушісі",
        }),
      });

      const data = await res.json();
      if (res.ok && data.announcement) {
        setAnnouncements([data.announcement, ...announcements]);
        setTitle("");
        setBody("");
        setMessage("Хабарландыру барлық таңдалған рөлдерге сәтті жарияланды!");
      } else {
        setMessage(data.error?.message || "Хабарландыру жарияланбады.");
      }
    } catch {
      setMessage("Сервермен байланыс қатесі.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {message && <div className="demo-note" role="status">{message}</div>}

      <section className="demo-panel">
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Megaphone size={18} color="#246b78" />
          Жаңа мектептік хабарландыру жариялау
        </h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem", marginTop: "1rem" }}>
          <label>
            Тақырыбы:
            <input
              type="text"
              required
              placeholder="Мысалы: 1-тоқсандық жиынтық бағалау кестесі"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label>
            Кімдерге арналған (Audience):
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as "ALL" | "TEACHERS" | "STUDENTS" | "PARENTS" | "CLASS")}
            >
              <option value="ALL">{audienceLabels.ALL}</option>
              <option value="TEACHERS">{audienceLabels.TEACHERS}</option>
              <option value="STUDENTS">{audienceLabels.STUDENTS}</option>
              <option value="PARENTS">{audienceLabels.PARENTS}</option>
              <option value="CLASS">{audienceLabels.CLASS}</option>
            </select>
          </label>

          {audience === "CLASS" && (
            <label>
              Сынып:
              <select value={className} onChange={(e) => setClassName(e.target.value)}>
                <option value="8А">8А сыныбы</option>
                <option value="9А">9А сыныбы</option>
                <option value="10А">10А сыныбы</option>
              </select>
            </label>
          )}

          <label>
            Хабарландыру мәтіні:
            <textarea
              required
              rows={4}
              placeholder="Хабарламаның толық мазмұнын енгізіңіз..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>

          <button className="button button-blue" type="submit" disabled={loading || !title.trim() || !body.trim()}>
            {loading ? "Жариялануда..." : "Хабарландыруды жариялау"}
          </button>
        </form>
      </section>

      <section className="demo-panel">
        <h2>Жарияланған хабарландырулар ({announcements.length})</h2>
        <div style={{ display: "grid", gap: "1rem", marginTop: "0.75rem" }}>
          {announcements.map((ann) => (
            <article
              key={ann.id}
              style={{
                border: "1px solid var(--border)",
                padding: "1rem",
                borderRadius: "8px",
                background: "#fafafa",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <b>{ann.title}</b>
                <span className="pill" style={{ fontSize: "0.75rem" }}>
                  {ann.audience === "ALL" ? "БАРЛЫҒЫНА" : ann.audience}
                </span>
              </div>
              <p style={{ margin: "0.5rem 0", fontSize: "0.9rem" }}>{ann.body}</p>
              <div style={{ fontSize: "0.8rem", color: "#666" }}>
                Автор: {ann.author} · {new Date(ann.publishedAt).toLocaleString("kk-KZ")}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
