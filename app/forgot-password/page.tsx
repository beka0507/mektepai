import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Құпиясөзді қалпына келтіру" };
export default function ForgotPasswordPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <main className="demo-page">
      <header className="demo-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <ThemeToggle />
          <Link href="/login" style={{ fontSize: "12px", color: "var(--muted, #546e74)", textDecoration: "none" }}>← Кіруге оралу</Link>
        </div>
      </header>
      <div className="login-shell">
        <section className="login-panel">
          <h1>Құпиясөзді қалпына келтіру.</h1>
          <p>Email енгізіңіз, қауіпсіз қалпына келтіру нұсқаулығы жіберіледі.</p>
          {configured ? (
            <AuthForm mode="recovery" />
          ) : (
            <div className="login-info">Серверлік пошта қызметі бапталған кезде қалпына келтіру сілтемесі тіркелген электрондық поштаңызға жолданады.</div>
          )}
        </section>
      </div>
    </main>
  );
}