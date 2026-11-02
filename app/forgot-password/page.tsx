import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { KeyRound, Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Құпиясөзді қалпына келтіру — MektepAI" };

export default function ForgotPasswordPage() {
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
          <Link href="/login" style={{ fontSize: "12px", color: "var(--muted, #546e74)", textDecoration: "none" }}>
            ← Кіруге оралу
          </Link>
        </div>
      </header>

      <div className="login-shell" style={{ padding: "40px 16px" }}>
        <section className="login-panel" style={{ width: "min(460px, 100%)", padding: "32px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#246b78" }}>
            <KeyRound size={22} />
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
              Құпиясөзді қалпына келтіру
            </span>
          </div>

          <h1 style={{ margin: "14px 0 6px", fontSize: "24px", letterSpacing: "-0.5px" }}>
            Құпиясөзді ұмыттыңыз ба?
          </h1>
          <p style={{ color: "#687a7d", fontSize: "13px", margin: "0 0 20px", lineHeight: "1.6" }}>
            Тіркелген электрондық поштаңызды енгізіңіз. Біз сізге қауіпсіз қалпына келтіру сілтемесін жібереміз.
          </p>

          {!configured && (
            <div
              style={{
                marginBottom: "20px",
                padding: "12px 14px",
                borderRadius: "8px",
                background: "#fffbeb",
                border: "1px solid #fde68a",
                fontSize: "12px",
                color: "#92400e",
                lineHeight: "1.5",
              }}
            >
              <b>Назар аударыңыз:</b> Vercel production серверінде бұлттық Supabase базасының кілттері орнатылмаған.
            </div>
          )}

          <AuthForm mode="recovery" />

          <div style={{ marginTop: "24px", textAlign: "center", fontSize: "12px", color: "#687a7d" }}>
            Құпиясөз есіңізде ме?{" "}
            <Link href="/login" style={{ color: "#246b78", fontWeight: 600, textDecoration: "none" }}>
              Жүйеге кіру
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
