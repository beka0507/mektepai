"use client";

import { useState, type FormEvent } from "react";

export function SubmissionForm({ assignmentId, configured, alreadySubmitted }: { assignmentId: string; configured: boolean; alreadySubmitted: boolean }) {
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(alreadySubmitted);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    if (!configured) {
      setMessage("Демо режимде жауап тек осы сессияда сақталады, дерекқорға жазылмайды.");
      setDone(true);
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`/api/students/assignments/${assignmentId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const result: { error?: { message?: string } } = await response.json();
      if (response.ok) {
        setDone(true);
        setMessage("Жауабың жіберілді.");
      } else {
        setMessage(result.error?.message ?? "Жіберу мүмкін болмады.");
      }
    } catch {
      setMessage("Байланыс қатесі. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  if (done) return <div className="demo-note">Тапсырма жіберілді. {message}</div>;

  return (
    <form className="submission-form" onSubmit={(event) => void submit(event)}>
      <label>Жауап мәтіні<textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={4000} rows={6} required /></label>
      <button className="button button-blue" type="submit" disabled={loading || !content.trim()}>{loading ? "Жіберілуде..." : "Тапсырманы жіберу"}</button>
      {message && <p role="status" className="profile-message">{message}</p>}
    </form>
  );
}
