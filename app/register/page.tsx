import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, GraduationCap, Lock, ShieldCheck, Sparkles, Users } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Тіркелу — MektepAI" };

export default function RegisterPage() {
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
          <Link href="/login" style={{ fontSize: "12px", color: "var(--muted, #546e74)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <ArrowLeft size={13} /> Кіруге оралу
          </Link>
        </div>
      </header>

      <div className="login-shell" style={{ padding: "40px 16px" }}>
        <section className="login-panel" style={{ width: "min(520px, 100%)", padding: "32px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#246b78" }}>
            <ShieldCheck size={22} />
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
              MektepAI Платформасы
            </span>
          </div>

          <h1 style={{ margin: "14px 0 6px", fontSize: "24px", letterSpacing: "-0.5px" }}>
            Платформаға тіркелу
          </h1>
          <p style={{ color: "#687a7d", fontSize: "13px", margin: "0 0 20px", lineHeight: "1.6" }}>
            Мектептің цифрлық ортасына қосылу үшін тиісті рөлге сай сұраныс жіберіңіз.
          </p>

          <div
            style={{
              display: "grid",
              gap: "10px",
              marginBottom: "24px",
              padding: "14px",
              background: "#f4f8f6",
              borderRadius: "8px",
              border: "1px solid #dbe6e2",
              fontSize: "12px",
              lineHeight: "1.5",
            }}
          >
            <div style={{ display: "flex", alignItems: "start", gap: "10px" }}>
              <GraduationCap size={16} color="#246b78" style={{ marginTop: "2px", flexShrink: 0 }} />
              <div>
                <b style={{ color: "#162c37" }}>Оқушы:</b> Мектеп сыныбының шақыру коды (Join Code) арқылы сыныпқа қосылады.
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "start", gap: "10px" }}>
              <BookOpen size={16} color="#246b78" style={{ marginTop: "2px", flexShrink: 0 }} />
              <div>
                <b style={{ color: "#162c37" }}>Мұғалім:</b> Пәндік өтінім береді, мектеп әкімшілігі мақұлдағаннан кейін қосылады.
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "start", gap: "10px" }}>
              <Users size={16} color="#246b78" style={{ marginTop: "2px", flexShrink: 0 }} />
              <div>
                <b style={{ color: "#162c37" }}>Ата-ана:</b> Балаға байланысу сұрауын жібереді, сынып жетекшісі растайды.
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "start", gap: "10px", paddingTop: "6px", borderTop: "1px solid #e1ebe7" }}>
              <Lock size={15} color="#8a5340" style={{ marginTop: "2px", flexShrink: 0 }} />
              <div style={{ fontSize: "11px", color: "#6e4b3e" }}>
                <b>Ескерту:</b> Мектеп директоры мен орынбасарларының аккаунттары ашық тіркелу арқылы емес, мектептің бастапқы цифрландыру хаттамасы арқылы жасақталады.
              </div>
            </div>
          </div>

          {configured ? (
            <AuthForm mode="signup" />
          ) : (
            <div
              style={{
                padding: "14px",
                borderRadius: "8px",
                background: "#fdf8ee",
                border: "1px solid #fae2b8",
                fontSize: "12px",
                color: "#7e5210",
                lineHeight: "1.6",
              }}
            >
              <b>Серверлік авторизация:</b> Supabase Auth байланысы конфигурацияланған ортада тіркелу сұраныстары автоматты түрде өңделеді. Қазір платформа жұмысын көру үшін тікелей жүйеге кіре аласыз:
              <div style={{ marginTop: "12px" }}>
                <Link href="/login" className="button button-blue" style={{ width: "100%", minHeight: "36px", fontSize: "12px", textDecoration: "none" }}>
                  Кіру бетіне өту
                </Link>
              </div>
            </div>
          )}

          <div style={{ marginTop: "24px", textAlign: "center", fontSize: "12px", color: "#687a7d" }}>
            Аккаунтыңыз бар ма?{" "}
            <Link href="/login" style={{ color: "#246b78", fontWeight: 600, textDecoration: "none" }}>
              Жүйеге кіру
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
