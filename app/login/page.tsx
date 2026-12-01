import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, LockKeyhole, ShieldCheck, Sparkles, UserPlus } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Жүйеге кіру — MektepAI" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = searchParams ? await searchParams : {};
  const isDevOrDemoAllowed = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_ALLOW_DEMO === "true";
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const authRequiredError = params?.error === "auth_not_configured";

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
              Ресми авторизация
            </span>
          </div>

          <h1 style={{ margin: "14px 0 6px", fontSize: "24px", letterSpacing: "-0.5px" }}>
            Жүйеге кіру
          </h1>
          <p style={{ color: "#687a7d", fontSize: "13px", margin: "0 0 20px", lineHeight: "1.6" }}>
            Мектептің цифрлық білім беру ортасына жеке аккаунтыңыз арқылы кіріңіз.
          </p>

          {params?.error === "oauth_failed" && (
            <p role="alert" style={{ marginBottom: "16px", color: "#b91c1c", fontSize: "12px" }}>
              Google арқылы авторизация аяқталмады. Қайта кіріп көріңіз.
            </p>
          )}

          {authRequiredError && (
            <div
              style={{
                marginBottom: "16px",
                padding: "10px 14px",
                borderRadius: "6px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#991b1b",
                fontSize: "12px",
                lineHeight: "1.5",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>Қорғалған мектеп бөлімдеріне кіру үшін жүйеге авторизациялану міндетті.</span>
            </div>
          )}

          {!configured && (
            <div
              style={{
                marginBottom: "20px",
                padding: "14px",
                borderRadius: "8px",
                background: "#fffbeb",
                border: "1px solid #fde68a",
                fontSize: "12px",
                color: "#92400e",
                lineHeight: "1.6",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, marginBottom: "4px" }}>
                <ShieldCheck size={16} color="#d97706" />
                <span>Бұлттық жүйе күйі: Баптау қажет</span>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#78350f" }}>
                Vercel Production ортасында Supabase Auth айнымалылары (<code>NEXT_PUBLIC_SUPABASE_URL</code>) әлі орнатылмаған. Ресми бұлттық база арқылы кез келген құрылғыдан кіру үшін Vercel Environment Variables баптауына Supabase кілттерін қосу қажет.
              </p>
            </div>
          )}

          <AuthForm nextPath="/app" mode="login" />
          <section className="demo-entry" style={{marginTop:24,padding:16,border:"1px solid var(--line,#dce4e1)",borderRadius:14}}>
            <div style={{display:"flex",alignItems:"center",gap:8,color:"#246b78"}}><Sparkles size={18}/><strong>Демо кабинеттер</strong></div>
            <p style={{fontSize:13,lineHeight:1.6,margin:"8px 0 12px"}}>Тіркелусіз платформаны көріңіз. Барлық дерек — ойдан шығарылған үлгі, өзгерістер тек осы браузерде сақталады.</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8}}>
              {([["student","Оқушы"],["teacher","Мұғалім"],["parent","Ата-ана"],["director","Директор"],["deputy","Завуч"]] as const).map(([role,label])=><Link key={role} href={`/demo/${role}`} className="button button-ghost" style={{minHeight:44,textAlign:"center",whiteSpace:"normal",gridColumn:role==="deputy"?"1 / -1":undefined}}>Демо {label.toLowerCase()} болып кіру</Link>)}
            </div>
          </section>

          {/* Dev Mode Only Preview: Not shown to real production users unless explicitly configured */}
          {isDevOrDemoAllowed && !configured && (
            <div
              style={{
                marginTop: "20px",
                padding: "14px",
                borderRadius: "8px",
                background: "#f0f6f4",
                border: "1px dashed #246b78",
                fontSize: "12px",
                color: "#2c5258",
                lineHeight: "1.6",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, marginBottom: "4px" }}>
                <ShieldCheck size={16} color="#246b78" />
                <span>Әзірлеушілерге арналған жергілікті орта (Dev Preview)</span>
              </div>
              <p style={{ margin: "4px 0 10px", fontSize: "11px", color: "#486a70" }}>
                Жергілікті сынақ ортасында интерфейсті қарау сілтемелері:
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "6px" }}>
                <Link href="/app/student" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Оқушы
                </Link>
                <Link href="/app/teacher" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Мұғалім
                </Link>
                <Link href="/app/parent" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Ата-ана
                </Link>
                <Link href="/app/director" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none" }}>
                  Директор
                </Link>
                <Link href="/app/deputy" className="button button-ghost" style={{ fontSize: "11px", minHeight: "32px", textDecoration: "none", gridColumn: "1 / -1" }}>
                  Директор орынбасары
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
