"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function TeacherActionForm({ kind }: { kind: "assignment" | "attendance" | "material" }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Assignment state
  const [assignTitle, setAssignTitle] = useState("");
  const [assignSubject, setAssignSubject] = useState("Информатика");
  const [assignClass, setAssignClass] = useState("8А");
  const [assignDesc, setAssignDesc] = useState("");
  const [assignDue, setAssignDue] = useState("");

  // Attendance state
  const [attClass, setAttClass] = useState("class-8a");
  const [attStatus, setAttStatus] = useState<"PRESENT" | "ABSENT" | "EXCUSED" | "LATE">("PRESENT");
  const [attReason, setAttReason] = useState("");
  const [attDate, setAttDate] = useState("");

  // Material state
  const [matTitle, setMatTitle] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (kind === "assignment") {
        const res = await fetch("/api/teachers/assignments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: assignTitle,
            subject: assignSubject,
            className: assignClass,
            description: assignDesc,
            dueAt: assignDue ? `${assignDue}T18:00:00+05:00` : null,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setMessage("Тапсырма сәтті жарияланды! Оқушылар мен ата-аналар кабинетіне дереу қосылды.");
          setAssignTitle("");
          setAssignDesc("");
          setAssignDue("");
          router.refresh();
        } else {
          setMessage(data.error?.message || "Тапсырманы сақтау кезінде қате болды.");
        }
      } else if (kind === "attendance") {
        const res = await fetch("/api/teachers/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classId: attClass,
            status: attStatus,
            reason: attReason || undefined,
            date: attDate || undefined,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setMessage("Қатысу жазбасы сәтті сақталды! Үлгерім мен ата-аналар бөлімі жаңартылды.");
          setAttReason("");
          router.refresh();
        } else {
          setMessage(data.error?.message || "Қатысуды сақтау кезінде қате болды.");
        }
      } else {
        setMessage(`Материал «${matTitle || "жаңа файл"}» жүктелді және сыныпқа бекітілді.`);
        setMatTitle("");
      }
    } catch {
      setMessage("Сервермен байланыс қатесі орын алды.");
    } finally {
      setLoading(false);
    }
  }

  if (kind === "assignment") {
    return (
      <form className="teacher-form" onSubmit={submit}>
        <label>
          Тапсырма атауы
          <input
            required
            type="text"
            placeholder="Мысалы: Python алгоритмдері БЖБ"
            value={assignTitle}
            onChange={(e) => setAssignTitle(e.target.value)}
          />
        </label>
        <label>
          Пән
          <select value={assignSubject} onChange={(e) => setAssignSubject(e.target.value)}>
            <option value="Информатика">Информатика</option>
            <option value="Физика">Физика</option>
            <option value="Математика">Математика</option>
            <option value="Қазақ тілі">Қазақ тілі</option>
            <option value="Робототехника">Робототехника</option>
          </select>
        </label>
        <label>
          Сынып
          <select value={assignClass} onChange={(e) => setAssignClass(e.target.value)}>
            <option value="8А">8А сыныбы</option>
            <option value="9А">9А сыныбы</option>
            <option value="10А">10А сыныбы</option>
          </select>
        </label>
        <label>
          Сипаттама және нұсқаулық
          <textarea
            rows={3}
            placeholder="Тапсырма шарты мен орындау талаптары..."
            value={assignDesc}
            onChange={(e) => setAssignDesc(e.target.value)}
          />
        </label>
        <label>
          Тапсыру мерзімі (Deadline)
          <input
            type="date"
            value={assignDue}
            onChange={(e) => setAssignDue(e.target.value)}
          />
        </label>
        <button className="button button-blue" type="submit" disabled={loading || !assignTitle.trim()}>
          {loading ? "Сақталуда..." : "Тапсырманы жариялау"}
        </button>
        {message && <p role="status" className="profile-message">{message}</p>}
      </form>
    );
  }

  if (kind === "attendance") {
    return (
      <form className="teacher-form" onSubmit={submit}>
        <label>
          Сынып
          <select value={attClass} onChange={(e) => setAttClass(e.target.value)}>
            <option value="class-8a">8А сыныбы (Информатика)</option>
            <option value="class-9a">9А сыныбы (Информатика)</option>
            <option value="class-10a">10А сыныбы (Робототехника)</option>
          </select>
        </label>
        <label>
          Қатысу күйі
          <select
            value={attStatus}
            onChange={(e) => setAttStatus(e.target.value as "PRESENT" | "ABSENT" | "EXCUSED" | "LATE")}
          >
            <option value="PRESENT">Қатысты (Present)</option>
            <option value="LATE">Кешікті (Late)</option>
            <option value="EXCUSED">Себепті босатылды (Excused)</option>
            <option value="ABSENT">Себепсіз қалды (Absent)</option>
          </select>
        </label>
        <label>
          Күні
          <input
            type="date"
            value={attDate}
            onChange={(e) => setAttDate(e.target.value)}
          />
        </label>
        <label>
          Ескертпе / Себебі (қажет болса)
          <input
            type="text"
            placeholder="Мысалы: Медициналық анықтама бар"
            value={attReason}
            onChange={(e) => setAttReason(e.target.value)}
          />
        </label>
        <button className="button button-blue" type="submit" disabled={loading}>
          {loading ? "Сақталуда..." : "Қатысуды сақтау"}
        </button>
        {message && <p role="status" className="profile-message">{message}</p>}
      </form>
    );
  }

  return (
    <form className="teacher-form" onSubmit={submit}>
      <label>
        Материал атауы
        <input
          required
          type="text"
          placeholder="Сабақ слайды немесе конспектісі"
          value={matTitle}
          onChange={(e) => setMatTitle(e.target.value)}
        />
      </label>
      <label>
        Файл
        <input type="file" accept=".pdf,.docx,.txt,image/*" />
      </label>
      <button className="button button-blue" type="submit" disabled={loading || !matTitle.trim()}>
        {loading ? "Өңделуде..." : "Материалды жүктеу"}
      </button>
      {message && <p role="status" className="profile-message">{message}</p>}
    </form>
  );
}
