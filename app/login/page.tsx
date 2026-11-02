import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LockKeyhole, ShieldCheck, Sparkles, UserPlus } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Жүйеге кіру — MektepAI" };

export default function LoginPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return (
    <main className="demo-page">
      <header className="demo-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Sparkles size={14} /></span>
          Mektep<span className="brand-light">AI</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <ThemeToggle />
          <Link href="/" style={{ fontSize: "12px", color: "var(--muted, #546e74)", textDecoration: "none" }}>
            ← Басты бетке оралу
          </Link>
        </div>
      </header>

      <div className="login-shell" style={{ padding: "40px 16px" }}>
        <section className="login-panel" style={{ width: "min(460px, 100%)", padding: "32px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#246b78" }}>
            <LockKeyhole size={22} />
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
              MektepAI Платформасы
            </span>
          </div>

          <h1 style={{ margin: "14px 0 6px", fontSize: "24px", letterSpacing: "-0.5px" }}>
            Жүйеге кіру
          </h1>
          <p style={{ color: "#687a7d", fontSize: "13px", margin: "0 0 24px", lineHeight: "1.6" }}>
            Мектептің бірыңғай цифрлық ортасына жеке аккаунтыңыз арқылы кіріңіз.
          </p>

          <AuthForm nextPath="/app" mode="login" />

          {!configured && (
            <div
              style={{
                marginTop: "20px",
                padding: "14px",
                borderRadius: "8px",
                background: "#f0f6f4",
                border: "1px solid #d4e4df",
                fontSize: "12px",
                color: "#2c5258",
                lineHeight: "1.6",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, marginBottom: "4px" }}>
                <ShieldCheck size={16} color="#246b78" />
                <span>Мектеп ортасына кіру (Рөлдік панельдер)</span>
              </div>
              <p style={{ margin: "4px 0 10px", fontSize: "11px", color: "#486a70" }}>
                Серверлік жүйе конфигурацияланған ортада пайдаланушы профиліне сай тиісті кеңістік автоматты түрде ашылады. Қазір төмендегі рөлдердің бірімен тікелей кіре аласыз:
              </p>
              <Link
                href="/app"
                className="button button-blue"
                style={{ width: "100%", minHeight: "38px", fontSize: "12px", textDecoration: "none", marginBottom: "8px" }}
              >
                Платформа жұмыс кеңістігіне өту <ArrowRight size={14} />
              </Link>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "6px" }}>
                <Link href="/app/student" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Оқушы панелі
                </Link>
                <Link href="/app/teacher" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Мұғалім панелі
                </Link>
                <Link href="/app/parent" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Ата-ана панелі
                </Link>
                <Link href="/app/director" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Директор панелі
                </Link>
                <Link href="/app/deputy" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none", gridColumn: "1 / -1" }}>
                  Директор орынбасары (Оқу ісі) панелі
                </Link>
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid #e5ebe6",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              fontSize: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#687a7d" }}>Аккаунтыңыз жоқ па?</span>
              <Link
                href="/register"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  color: "#246b78",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <UserPlus size={13} /> Тіркелу
              </Link>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Link
                href="/forgot-password"
                style={{ color: "#5a747b", textDecoration: "none" }}
              >
                Құпиясөзді ұмыттыңыз ба?
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
