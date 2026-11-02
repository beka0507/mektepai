"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { DEMO_PARENT_PROFILE, DEMO_PARENT_MESSAGES } from "@/lib/demo/parent";

export function ParentActionForm({ kind }: { kind: "profile" | "link" | "message" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Profile fields
  const [firstName, setFirstName] = useState(DEMO_PARENT_PROFILE.firstName);
  const [lastName, setLastName] = useState(DEMO_PARENT_PROFILE.lastName);
  const [phone, setPhone] = useState(DEMO_PARENT_PROFILE.phone ?? "");

  // Message fields
  const [recipient, setRecipient] = useState("Сынып жетекшісі (Дана Қасымова)");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  // Link fields
  const [identifier, setIdentifier] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (kind === "profile") {
        const trimmedFirst = firstName.trim();
        const trimmedLast = lastName.trim();
        if (!trimmedFirst || !trimmedLast) {
          setMessage("Аты мен тегін толтырыңыз.");
          setLoading(false);
          return;
        }
        DEMO_PARENT_PROFILE.firstName = trimmedFirst;
        DEMO_PARENT_PROFILE.lastName = trimmedLast;
        DEMO_PARENT_PROFILE.phone = phone.trim() || null;
        setMessage("Профиль деректері сәтті жаңартылды.");
        router.refresh();
      } else if (kind === "message") {
        const trimmedSubj = subject.trim();
        const trimmedBody = body.trim();
        if (!trimmedSubj || !trimmedBody) {
          setMessage("Тақырып пен хабарлама мәтінін енгізіңіз.");
          setLoading(false);
          return;
        }
        DEMO_PARENT_MESSAGES.unshift({
          id: `pm-${Date.now()}`,
          subject: trimmedSubj,
          body: trimmedBody,
          sender: `Мен → ${recipient}`,
          createdAt: new Date().toISOString(),
        });
        setSubject("");
        setBody("");
        setMessage("Хабарлама мұғалімге сәтті жолданды.");
        router.refresh();
      } else if (kind === "link") {
        const trimmedId = identifier.trim();
        if (!trimmedId) {
          setMessage("Оқушының аты-жөні немесе кодын енгізіңіз.");
          setLoading(false);
          return;
        }
        const res = await fetch("/api/parents/requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentIdentifier: trimmedId }),
        });
        const data = await res.json();
        if (res.ok) {
          setMessage(data.message ?? "Байланыс сұранысы сәтті жіберілді.");
          setIdentifier("");
          router.refresh();
        } else {
          setMessage(data.error?.message ?? "Сұранысты жіберу мүмкін болмады.");
        }
      }
    } catch {
      setMessage("Қате орын алды. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  if (kind === "profile") {
    return (
      <form className="teacher-form" onSubmit={(e) => void submit(e)}>
        <label>
          Аты
          <input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            maxLength={60}
          />
        </label>
        <label>
          Тегі
          <input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            maxLength={60}
          />
        </label>
        <label>
          Байланыс телефоны
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7 702 000 00 00"
            maxLength={30}
          />
        </label>
        <button className="button button-blue" type="submit" disabled={loading}>
          {loading ? "Сақталуда..." : "Профильді сақтау"}
        </button>
        {message && <p role="status" className="profile-message">{message}</p>}
      </form>
    );
  }

  if (kind === "message") {
    return (
      <form className="teacher-form" onSubmit={(e) => void submit(e)}>
        <label>
          Кімге
          <select
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              fontSize: "13px",
            }}
          >
            <option value="Сынып жетекшісі (Дана Қасымова)">Сынып жетекшісі (Дана Қасымова)</option>
            <option value="Математика мұғалімі (Әлия Нұрланова)">Математика мұғалімі (Әлия Нұрланова)</option>
            <option value="Физика мұғалімі (Бауыржан Сейітов)">Физика мұғалімі (Бауыржан Сейітов)</option>
            <option value="Мектеп әкімшілігі">Мектеп әкімшілігі</option>
          </select>
        </label>
        <label>
          Тақырып
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Мысалы: Сабаққа қатысу немесе сұрақ"
            required
            maxLength={100}
          />
        </label>
        <label>
          Хабарлама мәтіні
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Хабарламаңызды толық жазыңыз..."
            required
            maxLength={1000}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              fontSize: "13px",
            }}
          />
        </label>
        <button className="button button-blue" type="submit" disabled={loading}>
          {loading ? "Жіберілуде..." : "Хабарлама жіберу"}
        </button>
        {message && <p role="status" className="profile-message">{message}</p>}
      </form>
    );
  }

  return (
    <form className="teacher-form" onSubmit={(e) => void submit(e)}>
      <label>
        Оқушының аты-жөні немесе сынып коды
        <input
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="Мысалы: Ерасыл Тұрсынов немесе CLASS-8A"
          required
        />
      </label>
      <button className="button button-blue" type="submit" disabled={loading}>
        {loading ? "Жіберілуде..." : "Байланыс сұрауын жіберу"}
      </button>
      {message && <p role="status" className="profile-message">{message}</p>}
    </form>
  );
}
