"use client";

import { useState } from "react";
import {
  Check,
  ClipboardCopy,
  FileCheck2,
  FileText,
  ListOrdered,
  RefreshCw,
  Sparkles,
  TrendingUp
} from "lucide-react";

export function TeacherStudioView() {
  const [activeTab, setActiveTab] = useState<"lesson" | "quiz" | "progress">("lesson");
  const [grade, setGrade] = useState("8");
  const [subject, setSubject] = useState("Информатика");
  const [topic, setTopic] = useState("Python негіздері");
  const [duration, setDuration] = useState(45);
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    setCopied(false);

    try {
      const isQuiz = activeTab === "quiz";
      const message = isQuiz
        ? `${grade}-сыныпқа ${subject} пәнінен "${topic}" тақырыбына ${questionCount} сұрақтық тест құрастыр`
        : activeTab === "progress"
        ? `${grade}-сынып бойынша ${subject} пәнінен қалыптастырушы бағалау критерийлері мен оқушыға кері байланыс құрастыр`
        : `${grade}-сыныпқа ${subject} бойынша ${topic} сабақ жоспары`;

      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "studio",
          role: "TEACHER",
          grade,
          subject,
          topic,
          duration,
          questionCount,
          message,
        }),
      });

      const data = await response.json();
      setResult(data.answer ?? "Нәтиже дайындалмады.");
    } catch {
      setResult("Қате орын алды. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Top Description Panel */}
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h2 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Teacher Studio (Мұғалімнің AI зертханасы)</h2>
            <p className="panel-caption" style={{ margin: "4px 0 0" }}>Сабақ жоспары, интерактивті тесттер және қалыптастырушы бағалау жобаларын құрастыру</p>
          </div>

          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              onClick={() => { setActiveTab("lesson"); setResult(null); }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 12px",
                borderRadius: "6px",
                border: activeTab === "lesson" ? "1px solid var(--blue)" : "1px solid #dfe5e1",
                background: activeTab === "lesson" ? "var(--blue)" : "#fff",
                color: activeTab === "lesson" ? "#fff" : "var(--ink)",
                fontWeight: 650,
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              <FileText size={13} /> Сабақ жоспары
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab("quiz"); setResult(null); }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 12px",
                borderRadius: "6px",
                border: activeTab === "quiz" ? "1px solid var(--blue)" : "1px solid #dfe5e1",
                background: activeTab === "quiz" ? "var(--blue)" : "#fff",
                color: activeTab === "quiz" ? "#fff" : "var(--ink)",
                fontWeight: 650,
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              <ListOrdered size={13} /> Тест құрастыру
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab("progress"); setResult(null); }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 12px",
                borderRadius: "6px",
                border: activeTab === "progress" ? "1px solid var(--blue)" : "1px solid #dfe5e1",
                background: activeTab === "progress" ? "var(--blue)" : "#fff",
                color: activeTab === "progress" ? "#fff" : "var(--ink)",
                fontWeight: 650,
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              <TrendingUp size={13} /> Бағалау критерийлері
            </button>
          </div>
        </div>
      </section>

      {/* Inputs & Output Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 0.8fr) minmax(0, 1.2fr)", gap: "16px" }}>
        {/* Form Inputs */}
        <section className="demo-panel">
          <h3 style={{ margin: "0 0 12px", fontSize: "12px", fontWeight: 700 }}>Параметрлерді енгізу</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "10px", fontWeight: 650, color: "#617477", marginBottom: "4px" }}>
                Сынып:
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                style={{ width: "100%", height: "36px", padding: "0 10px", borderRadius: "6px", border: "1px solid #dfe5e1", fontSize: "11px" }}
              >
                {["5", "6", "7", "8", "9", "10", "11"].map((g) => (
                  <option key={g} value={g}>{g}-сынып</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "10px", fontWeight: 650, color: "#617477", marginBottom: "4px" }}>
                Пән:
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={{ width: "100%", height: "36px", padding: "0 10px", borderRadius: "6px", border: "1px solid #dfe5e1", fontSize: "11px" }}
              >
                {["Информатика", "Физика", "Математика", "Қазақ тілі", "Ағылшын тілі", "Тарих", "Химия"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "10px", fontWeight: 650, color: "#617477", marginBottom: "4px" }}>
                Тақырып:
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Мысалы: Python негіздері..."
                style={{ width: "100%", height: "36px", padding: "0 10px", borderRadius: "6px", border: "1px solid #dfe5e1", fontSize: "11px" }}
              />
            </div>

            {activeTab === "lesson" && (
              <div>
                <label style={{ display: "block", fontSize: "10px", fontWeight: 650, color: "#617477", marginBottom: "4px" }}>
                  Сабақ ұзақтығы (минут):
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  style={{ width: "100%", height: "36px", padding: "0 10px", borderRadius: "6px", border: "1px solid #dfe5e1", fontSize: "11px" }}
                >
                  <option value={30}>30 минут (қысқартылған)</option>
                  <option value={40}>40 минут</option>
                  <option value={45}>45 минут (стандарт)</option>
                  <option value={60}>60 минут (арнайы курс)</option>
                </select>
              </div>
            )}

            {activeTab === "quiz" && (
              <div>
                <label style={{ display: "block", fontSize: "10px", fontWeight: 650, color: "#617477", marginBottom: "4px" }}>
                  Сұрақтар саны:
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  style={{ width: "100%", height: "36px", padding: "0 10px", borderRadius: "6px", border: "1px solid #dfe5e1", fontSize: "11px" }}
                >
                  <option value={3}>3 сұрақ (шағын тексеру)</option>
                  <option value={5}>5 сұрақ (стандарт)</option>
                  <option value={10}>10 сұрақ (толық тест)</option>
                </select>
              </div>
            )}

            <button
              type="button"
              disabled={loading || !topic.trim()}
              onClick={handleGenerate}
              className="button button-blue"
              style={{ width: "100%", height: "40px", fontSize: "11px", marginTop: "8px" }}
            >
              {loading ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>{activeTab === "lesson" ? "Сабақ жоспарын құру" : activeTab === "quiz" ? "Тестті құрастыру" : "Бағалау жобасын алу"}</span>
            </button>

            <div style={{ padding: "8px 10px", background: "#f8fbf9", borderRadius: "6px", fontSize: "9px", color: "#647775", display: "flex", gap: "6px" }}>
              <FileCheck2 size={13} color="var(--blue)" style={{ flexShrink: 0 }} />
              <span>Жасалған жобаны мұғалім сынып ерекшелігіне сай өңдеп, тексеруі қажет.</span>
            </div>
          </div>
        </section>

        {/* Generated Output */}
        <section className="demo-panel">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <h3 style={{ margin: 0, fontSize: "12px", fontWeight: 700 }}>Нәтиже (Жоба)</h3>
            {result && (
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "5px 10px",
                  borderRadius: "5px",
                  border: "1px solid #dfe5e1",
                  background: "#fff",
                  fontSize: "10px",
                  color: "#54686b",
                  cursor: "pointer",
                }}
              >
                {copied ? <Check size={12} color="#377b5a" /> : <ClipboardCopy size={12} />}
                <span>{copied ? "Көшірілді!" : "Көшіріп алу"}</span>
              </button>
            )}
          </div>

          {result ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <pre
                style={{
                  padding: "16px",
                  borderRadius: "8px",
                  background: "#fbfcfb",
                  border: "1px solid #e2e8e4",
                  fontSize: "11px",
                  lineHeight: "1.75",
                  color: "var(--ink)",
                  whiteSpace: "pre-wrap",
                  fontFamily: "inherit",
                  maxHeight: "500px",
                  overflowY: "auto",
                }}
              >
                {result}
              </pre>

              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "9px", color: "#7a8a88" }}>
                <span className="source-chip">Мұғалім тексеруі міндетті</span>
                <span>Бұл сабақ жобасы бағдарлама талаптарына сай жасалды.</span>
              </div>
            </div>
          ) : (
            <div style={{ minHeight: "280px", display: "grid", placeItems: "center", color: "#9ca9a6", textAlign: "center", fontSize: "11px", border: "1px dashed #d9e3dc", borderRadius: "8px" }}>
              <div>
                <Sparkles size={24} style={{ margin: "0 auto 8px", opacity: 0.6 }} />
                <p style={{ margin: 0 }}>Параметрлерді таңдап, батырманы басыңыз.<br />AI құрылымдалған сабақ жобасын әзірлейді.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
