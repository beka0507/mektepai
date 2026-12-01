"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function translateAuthError(errorMsg: string): string {
  const lower = errorMsg.toLowerCase();
  if (lower.includes("invalid login credentials") || lower.includes("invalid_credentials")) {
    return "Кіру мүмкін болмады: Email немесе құпиясөз қате енгізілді.";
  }
  if (lower.includes("email not confirmed")) {
    return "Электрондық поштаңыз әлі расталмаған. Поштаңызды ашып, растау сілтемесін басыңыз.";
  }
  if (lower.includes("already registered") || lower.includes("user_already_exists")) {
    return "Бұл email мекенжайымен пайдаланушы бұрын тіркелген. Кіру бетіне өтіңіз немесе құпиясөзді қалпына келтіріңіз.";
  }
  if (lower.includes("password should be at least")) {
    return "Құпиясөз тым қысқа. Қауіпсіздік үшін кемінде 8 таңба енгізіңіз.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Сұрау саны тым көп. Біраздан соң қайталап көріңіз.";
  }
  return errorMsg || "Авторизация кезінде қате орын алды. Деректерді тексеріңіз.";
}

export function AuthForm({
  nextPath = "/app",
  mode = "login",
}: {
  nextPath?: string;
  mode?: "login" | "signup" | "recovery";
}) {
  const [currentMode, setCurrentMode] = useState<"login" | "signup" | "recovery">(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER" | "PARENT">("STUDENT");
  const [joinCode, setJoinCode] = useState("");
  const [subject, setSubject] = useState("");
  const [childInfo, setChildInfo] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const safeNextPath = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/app";

  async function signInWithGoogle() {
    setMessage("");
    setIsSuccess(false);
    const client = createSupabaseBrowserClient();
    if (!client) {
      setMessage("Авторизация қызметі қолжетімсіз.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: new URL("/auth/callback", window.location.origin).toString(),
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) {
        setMessage(translateAuthError(error.message));
        setLoading(false);
      }
    } catch {
      setMessage("Google арқылы кіру мүмкін болмады. Қайталап көріңіз.");
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSuccess(false);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setMessage("Email мекенжайын енгізіңіз.");
      return;
    }

    if (currentMode === "signup") {
      if (fullName.trim().length < 2) {
        setMessage("Толық аты-жөніңізді енгізіңіз.");
        return;
      }
      if (role === "STUDENT" && !joinCode.trim()) {
        setMessage("Сыныптың шақыру кодын (Join Code) енгізіңіз.");
        return;
      }
      if (role === "TEACHER" && !subject.trim()) {
        setMessage("Оқытатын негізгі пәніңізді енгізіңіз.");
        return;
      }
      if (role === "PARENT" && !childInfo.trim()) {
        setMessage("Баланың аты-жөні немесе кодын енгізіңіз.");
        return;
      }
    }

    const client = createSupabaseBrowserClient();
    if (!client) {
      setMessage(
        "Назар аударыңыз: Vercel Production ортасында Supabase Auth әлі бапталмаған (NEXT_PUBLIC_SUPABASE_URL орнатылмаған). Бұлттық жүйеге кіру үшін жоба әкімшісі Vercel Environment Variables баптауларына Supabase кілттерін қосуы қажет."
      );
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (currentMode === "signup") {
        const metadata: Record<string, string> = {
          full_name: fullName.trim(),
          role,
        };
        if (role === "STUDENT" && joinCode.trim()) metadata.join_code = joinCode.trim();
        if (role === "TEACHER" && subject.trim()) metadata.subject = subject.trim();
        if (role === "PARENT" && childInfo.trim()) metadata.child_info = childInfo.trim();

        const result = await client.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: metadata,
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (result.error) {
          setMessage(translateAuthError(result.error.message));
        } else {
          setIsSuccess(true);
          setMessage("Егер бұл жаңа аккаунт болса, поштаңызға растау сілтемесі жіберіледі. Бұрын Google немесе Email арқылы тіркелген болсаңыз, қайта тіркелудің қажеті жоқ — кіру бетіне өтіңіз. Мұғалім рөлін мектеп әкімшісі бекітеді.");
        }
      } else if (currentMode === "recovery") {
        const result = await client.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (result.error) {
          setMessage(translateAuthError(result.error.message));
        } else {
          setIsSuccess(true);
          setMessage("Құпиясөзді қалпына келтіру сілтемесі поштаңызға сәтті жіберілді. Поштаңызды тексеріңіз.");
        }
      } else {
        const result = await client.auth.signInWithPassword({ email: trimmedEmail, password });
        if (result.error) {
          setMessage(translateAuthError(result.error.message));
        } else {
          const { data: profile } = await client.from("profiles")
            .select("role, is_active, is_teacher_approved")
            .eq("user_id", result.data.user.id)
            .maybeSingle();
          const routes: Record<string, string> = {
            STUDENT: "/app/student", TEACHER: "/app/teacher",
            PARENT: "/app/parent", DIRECTOR: "/app/director", DEPUTY: "/app/deputy",
          };
          if (!profile?.is_active || (profile.role === "TEACHER" && !profile.is_teacher_approved) || !routes[profile.role]) {
            await client.auth.signOut();
            setMessage("Аккаунт рұқсаты әлі бекітілмеген. Мектеп әкімшісіне хабарласыңыз.");
          } else {
            window.location.assign(safeNextPath === "/app" ? routes[profile.role] : safeNextPath);
          }
        }
      }
    } catch {
      setMessage("Күтпеген желілік қате орын алды. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={(event) => void submit(event)}>
      {currentMode === "signup" && (
        <>
          <label>
            Аты-жөніңіз (Толық)
            <input
              type="text"
              autoComplete="name"
              placeholder="Мысалы: Асан Серікұлы"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </label>

          <label>
            Платформадағы рөліңіз
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "STUDENT" | "TEACHER" | "PARENT")}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid var(--border, #c3d4d7)",
                background: "var(--card, #ffffff)",
                fontSize: "13px",
                marginBottom: "12px",
              }}
            >
              <option value="STUDENT">Оқушы (Сынып коды арқылы)</option>
              <option value="TEACHER">Мұғалім (Пән бойынша өтінім)</option>
              <option value="PARENT">Ата-ана (Балаға байланысу)</option>
            </select>
          </label>

          {role === "STUDENT" && (
            <label>
              Сыныптың шақыру коды (Join Code)
              <input
                type="text"
                placeholder="Мысалы: CLASS-8A немесе мұғалім берген код"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                required
              />
            </label>
          )}

          {role === "TEACHER" && (
            <label>
              Оқытатын негізгі пәніңіз
              <input
                type="text"
                placeholder="Мысалы: Информатика, Математика, Физика"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </label>
          )}

          {role === "PARENT" && (
            <label>
              Баланың аты-жөні немесе коды
              <input
                type="text"
                placeholder="Мысалы: Әлихан Сейітов (8А сыныбы)"
                value={childInfo}
                onChange={(e) => setChildInfo(e.target.value)}
                required
              />
            </label>
          )}
        </>
      )}

      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          placeholder="user@mektep.kz"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>

      {currentMode !== "recovery" && (
        <label>
          Құпиясөз
          <input
            type="password"
            autoComplete={currentMode === "signup" ? "new-password" : "current-password"}
            minLength={8}
            placeholder="Кемінде 8 таңба"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "4px 0 12px", fontSize: "12px" }}>
        {currentMode === "login" && (
          <button
            type="button"
            onClick={() => { setCurrentMode("recovery"); setMessage(""); setIsSuccess(false); }}
            style={{ background: "none", border: "none", color: "#246b78", cursor: "pointer", padding: 0, textDecoration: "underline" }}
          >
            Құпиясөзді ұмыттыңыз ба?
          </button>
        )}
        {currentMode === "recovery" && (
          <button
            type="button"
            onClick={() => { setCurrentMode("login"); setMessage(""); setIsSuccess(false); }}
            style={{ background: "none", border: "none", color: "#246b78", cursor: "pointer", padding: 0, textDecoration: "underline" }}
          >
            ← Кіруге оралу
          </button>
        )}
      </div>

      <button className="button button-blue" type="submit" disabled={loading} style={{ width: "100%", minHeight: "38px" }}>
        {loading
          ? "Орындалуда..."
          : currentMode === "login"
          ? "Кіру"
          : currentMode === "signup"
          ? "Тіркелуге өтінім беру"
          : "Қалпына келтіру сілтемесін жіберу"}
      </button>

      {currentMode === "signup" && (
        <div style={{ marginTop: "14px", padding: "12px", borderRadius: "8px", border: "1px solid var(--border, #dce4e1)", fontSize: "12px", lineHeight: 1.6 }}>
          <strong>Google аккаунтыңыз бар ма?</strong>
          <p style={{ margin: "6px 0" }}>Бұрын Google арқылы кірген болсаңыз, қайта тіркелмеңіз. Рөлді мектеп әкімшісі бекітеді.</p>
          <a href="/login" style={{ color: "#246b78", fontWeight: 600 }}>Google арқылы кіру →</a>
        </div>
      )}

      {currentMode === "login" && (
        <>
          <div style={{ textAlign: "center", margin: "12px 0", color: "var(--muted, #687a7d)", fontSize: "12px" }}>
            немесе
          </div>
          <button className="button button-ghost" type="button" disabled={loading}
            onClick={() => void signInWithGoogle()}
            style={{ width: "100%", minHeight: "42px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
            <span aria-hidden="true" style={{ color: "#4285F4", fontWeight: 700, fontSize: "18px" }}>G</span>
            Google арқылы кіру
          </button>
          <p style={{ fontSize: "11px", color: "var(--muted, #687a7d)", margin: "8px 0 0" }}>
            Жаңа Google аккаунты оқушы профилін ашады. Басқа рөлді мектеп әкімшісі бекітеді.
          </p>
        </>
      )}

      {message && (
        <p role="alert" style={{ marginTop: "12px", fontSize: "12px", color: isSuccess ? "#15803d" : "#b91c1c", lineHeight: "1.5" }}>
          {message}
        </p>
      )}
    </form>
  );
}
