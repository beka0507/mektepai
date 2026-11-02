"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { StudentProfile } from "@/types/student";

export function ProfileForm({ profile }: { profile: StudentProfile; configured?: boolean }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? "");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    if (!trimmedFirst || !trimmedLast) {
      setMessage("Аты мен тегін толық енгізіңіз.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/students/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: trimmedFirst,
          lastName: trimmedLast,
          phone: phone.trim() || null,
          birthDate: birthDate.trim() || null,
        }),
      });
      const result: { error?: { message?: string } } = await response.json();
      if (response.ok) {
        setMessage("Профиль сәтті сақталды.");
        router.refresh();
      } else {
        setMessage(result.error?.message ?? "Сақтау мүмкін болмады.");
      }
    } catch {
      setMessage("Байланыс қатесі. Қайталап көріңіз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="profile-form" onSubmit={(event) => void submit(event)}>
      <div className="profile-grid">
        <label>
          Аты
          <input
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            maxLength={80}
            required
          />
        </label>
        <label>
          Тегі
          <input
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            maxLength={80}
            required
          />
        </label>
        <label>
          Телефон
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={30}
            placeholder="+7 700 000 00 00"
          />
        </label>
        <label>
          Туған күні
          <input
            type="date"
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
          />
        </label>
      </div>
      <button className="button button-blue" type="submit" disabled={loading}>
        {loading ? "Сақталуда..." : "Сақтау"}
      </button>
      {message && <p role="status" className="profile-message">{message}</p>}
    </form>
  );
}
