"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Құпиясөз кемінде 8 таңбадан тұруы керек.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Құпиясөздер бір-біріне сәйкес келмейді.");
      return;
    }

    const client = createSupabaseBrowserClient();
    if (!client) {
      setError("Авторизация қызметі қолжетімсіз.");
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await client.auth.updateUser({ password });
      if (resetError) {
        setError(resetError.message || "Құпиясөзді жаңарту кезінде қате орын алды.");
      } else {
        setSuccess(true);
        setMessage("Құпиясөзіңіз сәтті жаңартылды! Енді жаңа құпиясөзбен жүйеге кіре аласыз.");
      }
    } catch {
      setError("Құпиясөзді жаңарту кезінде күтпеген қате орын алды.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="demo-page">
      <header className="demo-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Sparkles size={14} /></span>
          Mektep<span className="brand-light">AI</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <ThemeToggle />
          <Link href="/login" style={{ fontSize: "12px", color: "var(--muted, #546e74)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <ArrowLeft size={13} /> Кіруге оралу
          </Link>
        </div>
      </header>

      <div className="login-shell" style={{ padding: "40px 16px" }}>
        <section className="login-panel" style={{ width: "min(460px, 100%)", padding: "32px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#246b78" }}>
            <KeyRound size={22} />
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
              Қауіпсіздік
            </span>
          </div>

          <h1 style={{ margin: "14px 0 6px", fontSize: "24px", letterSpacing: "-0.5px" }}>
            Жаңа құпиясөз орнату
          </h1>
          <p style={{ color: "#687a7d", fontSize: "13px", margin: "0 0 24px", lineHeight: "1.6" }}>
            Аккаунтыңыз үшін жаңа, сенімді құпиясөз енгізіңіз.
          </p>

          {success ? (
            <div style={{ padding: "16px", borderRadius: "8px", background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", fontSize: "13px", lineHeight: "1.6" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, marginBottom: "8px" }}>
                <CheckCircle2 size={18} color="#16a34a" />
                {message}
              </div>
              <Link href="/login" className="button button-blue" style={{ display: "inline-flex", justifyContent: "center", width: "100%", marginTop: "12px", textDecoration: "none" }}>
                Жүйеге кіру
              </Link>
            </div>
          ) : (
            <form className="auth-form" onSubmit={(e) => void handleReset(e)}>
              <label>
                Жаңа құпиясөз
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Кемінде 8 таңба"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>

              <label>
                Құпиясөзді растау
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Құпиясөзді қайталаңыз"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </label>

              {error && <p role="alert" style={{ color: "#b91c1c", fontSize: "12px", margin: "4px 0" }}>{error}</p>}

              <button className="button button-blue" type="submit" disabled={loading} style={{ width: "100%", minHeight: "40px", marginTop: "12px" }}>
                {loading ? "Сақталуда..." : "Құпиясөзді сақтау"}
              </button>
            </form>
          )}

          <div style={{ marginTop: "24px", textAlign: "center", fontSize: "12px", color: "#687a7d" }}>
            <Link href="/login" style={{ color: "#246b78", fontWeight: 600, textDecoration: "none" }}>
              ← Жүйеге кіру бетіне оралу
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

