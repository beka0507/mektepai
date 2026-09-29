"use client";

import { useState, type FormEvent } from "react";
import { FileCheck2, Sparkles } from "lucide-react";

export function StudioDemo() {
  const [grade, setGrade] = useState("8");
  const [subject, setSubject] = useState("Информатика");
  const [topic, setTopic] = useState("Python тіліндегі айнымалылар");
  const [duration, setDuration] = useState(30);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "studio", grade, subject, topic, duration, message: `${grade}-сынып ${subject}: ${topic}` }) });
      const result: { answer?: string; error?: { message?: string } } = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Жоспарды дайындау мүмкін болмады.");
      setAnswer(result.answer ?? "Жоспар бос қайтты.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Қате пайда болды.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="studio-layout"><form className="demo-panel studio-form" onSubmit={(event) => void generate(event)}><h2>Сабақ параметрлері</h2><p className="panel-caption">Жоба жарияланбайды. Алдымен мұғалім тексереді.</p><label>Сынып<select value={grade} onChange={(event) => setGrade(event.target.value)}>{["7", "8", "9", "10", "11"].map((value) => <option key={value}>{value}</option>)}</select></label><label>Пән<input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={80} required /></label><label>Тақырып<input value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={160} required /></label><label>Ұзақтығы · минут<input type="number" min={10} max={120} step={5} value={duration} onChange={(event) => setDuration(Number(event.target.value))} required /></label><button className="button button-blue" type="submit" disabled={loading}>{loading ? "Жоспар дайындалып жатыр..." : "Жоспар жобасын жасау"} <Sparkles size={14} /></button>{error && <p role="alert">{error}</p>}</form><section className="demo-panel studio-result"><h2>Сабақ жоспарының жобасы</h2><p className="panel-caption">AI түсіндірмесі · тексеріп, өңдеңіз</p>{answer ? <><pre>{answer}</pre><div className="demo-note"><FileCheck2 size={15} /> Мұғалім тексермейінше жарияланбайды.</div></> : <div className="studio-empty">Сынып пен тақырыпты енгізіп, жоба дайындаңыз.</div>}</section></div>;
}