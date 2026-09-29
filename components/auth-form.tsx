"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AuthForm({ nextPath = "/app", mode = "login" }: { nextPath?: string; mode?: "login" | "signup" | "recovery" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = createSupabaseBrowserClient();
    if (!client) return;
    setLoading(true);
    setMessage("");
    const result = mode === "signup" ? await client.auth.signUp({ email, password }) : mode === "recovery" ? await client.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }) : await client.auth.signInWithPassword({ email, password });
    if (result.error) setMessage("Сұрауды орындау мүмкін болмады. Деректерді тексеріңіз.");
    else if (mode === "login") window.location.assign(nextPath);
    else setMessage(mode === "signup" ? "Поштаңызды тексеріп, аккаунтты растаңыз." : "Қалпына келтіру сілтемесі поштаға жіберілді.");
    setLoading(false);
  }

  return <form className="auth-form" onSubmit={(event) => void submit(event)}><label>Email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>{mode !== "recovery" && <label>Құпиясөз<input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>}<button className="button button-blue" type="submit" disabled={loading}>{loading ? "Орындалуда..." : mode === "login" ? "Кіру" : mode === "signup" ? "Тіркелу" : "Сілтемені жіберу"}</button>{message && <p role="alert">{message}</p>}</form>;
}