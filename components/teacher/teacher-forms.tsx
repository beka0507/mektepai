"use client";

import { useState, type FormEvent } from "react";

export function TeacherActionForm({ kind }: { kind: "assignment" | "attendance" | "material" }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const labels = kind === "assignment" ? ["Тапсырма атауы", "Сипаттама", "Пән және сынып", "Мерзімі"] : kind === "attendance" ? ["Сынып", "Сабақ", "Қатысу күйі"] : ["Материал атауы", "Пән және сынып", "Сипаттама", "Файл"];
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setLoading(true); window.setTimeout(() => { setMessage("Демо режимде сұрау қабылданды. Supabase бапталғанда дерекқорға сақталады."); setLoading(false); }, 350); }
  return <form className="teacher-form" onSubmit={submit}>{labels.map((label, index) => <label key={label}>{label}{kind === "material" && index === 3 ? <input type="file" accept=".pdf,.docx,.txt,image/*" /> : kind === "attendance" && index === 2 ? <select><option>Қатысты</option><option>Себепті босатылды</option><option>Себепсіз қалды</option></select> : <input required={index === 0} type={label === "Мерзімі" ? "date" : "text"} placeholder={label} />}</label>)}<button className="button button-blue" type="submit" disabled={loading}>{loading ? "Өңделуде..." : kind === "assignment" ? "Тапсырма жобасын сақтау" : kind === "attendance" ? "Қатысуды сақтау" : "Материалды жүктеу"}</button>{message && <p role="status" className="profile-message">{message}</p>}</form>;
}
