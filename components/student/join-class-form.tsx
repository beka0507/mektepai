"use client";

import { useState, type FormEvent } from "react";

export function JoinClassForm({ configured }: { configured?: boolean } = {}) {
  void configured;
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/students/join-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const result: { error?: { message?: string }; message?: string } = await response.json();
      setMessage(response.ok ? (result.message ?? "Сыныпқа сәтті қосылдыңыз.") : (result.error?.message ?? "Код қате немесе сынып табылмады."));
    } catch {
      setMessage("Байланыс қатесі. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="join-class-form" onSubmit={(event) => void submit(event)}>
      <label>Сынып коды<input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Мысалы: CLASS-8A" maxLength={30} required /></label>
      <button className="button button-lime" type="submit" disabled={loading}>{loading ? "Тексерілуде..." : "Сыныпқа қосылу"}</button>
      {message && <p role="status" className="profile-message">{message}</p>}
    </form>
  );
}
