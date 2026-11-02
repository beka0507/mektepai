"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function SubmissionForm({ assignmentId, alreadySubmitted }: { assignmentId: string; configured?: boolean; alreadySubmitted: boolean }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(alreadySubmitted);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(`/api/students/assignments/${assignmentId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const result: { error?: { message?: string }; source?: string } = await response.json();
      if (response.ok) {
        setDone(true);
        setMessage("Жауабың сәтті жіберілді. Мұғалім тексерген соң баға қойылады.");
        router.refresh();
      } else {
        setMessage(result.error?.message ?? "Жіберу мүмкін болмады.");
      }
    } catch {
      setMessage("Байланыс қатесі. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  if (done) return <div className="demo-note">Тапсырма жіберілді. {message || "Жауабыңыз мұғалімге жолданды."}</div>;

  return (
    <form className="submission-form" onSubmit={(event) => void submit(event)}>
      <label>
        Жауап мәтіні
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={4000}
          rows={6}
          required
        />
      </label>
      <button className="button button-blue" type="submit" disabled={loading || !content.trim()}>
        {loading ? "Жіберілуде..." : "Тапсырманы жіберу"}
      </button>
      {message && <p role="status" className="profile-message">{message}</p>}
    </form>
  );
}
