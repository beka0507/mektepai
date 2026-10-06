"use client";

import { useState } from "react";
import { BookOpen, Check, GraduationCap, UserCheck, Users } from "lucide-react";
import type { SchoolClassItem, SubjectItem, TeacherItem, TeacherStatus } from "@/types/operations";

export function AdminTeachersManager({
  initialTeachers,
  classes,
  subjects,
}: {
  initialTeachers: TeacherItem[];
  classes: SchoolClassItem[];
  subjects: SubjectItem[];
}) {
  const [teachers, setTeachers] = useState<TeacherItem[]>(initialTeachers);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal / selection state
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [subjectToAssign, setSubjectToAssign] = useState(subjects[0]?.name || "Информатика");
  const [classToAssign, setClassToAssign] = useState(classes[0]?.name || "8А");
  const [classTeacherClassId, setClassTeacherClassId] = useState(classes[0]?.id || "cls-8a");

  async function handleStatusChange(teacherId: string, status: TeacherStatus) {
    setActionLoading(`status-${teacherId}`);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_status", teacherId, status }),
      });
      const data = await res.json();
      if (res.ok && data.teacher) {
        setTeachers(teachers.map((t) => (t.id === teacherId || t.userId === teacherId ? data.teacher : t)));
        setFeedback(`Мұғалім статусы "${status}" күйіне өзгертілді.`);
      } else {
        setFeedback(data.error?.message || "Қате орын алды.");
      }
    } catch {
      setFeedback("Желі қатесі.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleAssignSubject(teacherId: string) {
    if (!subjectToAssign) return;
    setActionLoading(`subj-${teacherId}`);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign_subject", teacherId, subjectName: subjectToAssign }),
      });
      const data = await res.json();
      if (res.ok && data.teacher) {
        setTeachers(teachers.map((t) => (t.id === teacherId || t.userId === teacherId ? data.teacher : t)));
        setFeedback(`Мұғалімге "${subjectToAssign}" пәні сәтті бекітілді.`);
        setSelectedTeacherId(null);
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function handleAssignClass(teacherId: string) {
    if (!classToAssign) return;
    setActionLoading(`cls-${teacherId}`);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign_class", teacherId, className: classToAssign }),
      });
      const data = await res.json();
      if (res.ok && data.teacher) {
        setTeachers(teachers.map((t) => (t.id === teacherId || t.userId === teacherId ? data.teacher : t)));
        setFeedback(`Мұғалімге "${classToAssign}" сыныбы сәтті бекітілді.`);
        setSelectedTeacherId(null);
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function handleAssignClassTeacher(teacherId: string) {
    if (!classTeacherClassId) return;
    setActionLoading(`ct-${teacherId}`);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign_class_teacher", teacherId, classId: classTeacherClassId }),
      });
      const data = await res.json();
      if (res.ok && data.teacher) {
        setTeachers(teachers.map((t) => (t.id === teacherId || t.userId === teacherId ? data.teacher : t)));
        setFeedback(`Мұғалім сынып жетекшісі болып сәтті тағайындалды.`);
        setSelectedTeacherId(null);
      }
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {feedback && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            background: "#e8f5e9",
            color: "#2e7d32",
            fontSize: "13px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Check size={16} /> {feedback}
        </div>
      )}

      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "17px" }}>Мұғалімдер контингенті ({teachers.length})</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              Мұғалімдерді тіркеу, мақұлдау, пән және сынып жетекшілігін бекіту.
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gap: "12px" }}>
          {teachers.map((teacher) => {
            const statusColor =
              teacher.status === "ACTIVE"
                ? { bg: "#e8f5e9", text: "#2e7d32" }
                : teacher.status === "APPROVED"
                ? { bg: "#e3f2fd", text: "#1565c0" }
                : teacher.status === "PENDING"
                ? { bg: "#fff9c4", text: "#f57f17" }
                : { bg: "#f5f5f5", text: "#616161" };

            const isSelected = selectedTeacherId === teacher.id || selectedTeacherId === teacher.userId;

            return (
              <div
                key={teacher.id || teacher.userId}
                style={{
                  padding: "14px 16px",
                  borderRadius: "10px",
                  border: "1px solid var(--line, #dce4e1)",
                  background: "var(--paper, #fff)",
                  display: "grid",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <b style={{ fontSize: "15px" }}>
                      {teacher.firstName} {teacher.lastName}
                    </b>
                    <div style={{ fontSize: "12px", color: "var(--muted, #687a7d)" }}>
                      {teacher.email} · {teacher.phone || "Телефон көрсетілмеген"}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      className="pill"
                      style={{
                        background: statusColor.bg,
                        color: statusColor.text,
                        fontWeight: 700,
                        fontSize: "11px",
                      }}
                    >
                      {teacher.status}
                    </span>

                    {teacher.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(teacher.id, "APPROVED")}
                        disabled={actionLoading === `status-${teacher.id}`}
                        className="button button-blue button-small"
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <UserCheck size={12} /> Мақұлдау
                      </button>
                    )}

                    {teacher.status === "APPROVED" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(teacher.id, "ACTIVE")}
                        disabled={actionLoading === `status-${teacher.id}`}
                        className="button button-dark button-small"
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <Check size={12} /> Белсенді ету
                      </button>
                    )}

                    {teacher.status === "ACTIVE" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(teacher.id, "APPROVED")}
                        disabled={actionLoading === `status-${teacher.id}`}
                        style={{
                          background: "transparent",
                          border: "1px solid var(--line, #dce4e1)",
                          borderRadius: "6px",
                          padding: "4px 8px",
                          fontSize: "11px",
                          color: "var(--muted, #687a7d)",
                          cursor: "pointer",
                        }}
                      >
                        Тоқтата тұру
                      </button>
                    )}
                  </div>
                </div>

                {/* Details: Subjects, Classes, Class Teacher */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", fontSize: "12px", color: "var(--ink, #162c37)" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <BookOpen size={13} color="var(--blue, #246b78)" />
                    <span><b>Пәндері:</b> {teacher.subjects.length ? teacher.subjects.join(", ") : "Тағайындалмаған"}</span>
                  </div>

                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <Users size={13} color="var(--blue, #246b78)" />
                    <span><b>Сыныптары:</b> {teacher.classes.length ? teacher.classes.join(", ") : "Тағайындалмаған"}</span>
                  </div>

                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <GraduationCap size={13} color="#2e7d32" />
                    <span>
                      <b>Сынып жетекшілігі:</b>{" "}
                      {teacher.classTeacherOfClassName ? (
                        <span style={{ color: "#2e7d32", fontWeight: 700 }}>
                          {teacher.classTeacherOfClassName} сыныбы
                        </span>
                      ) : (
                        "Жоқ"
                      )}
                    </span>
                  </div>
                </div>

                {/* Assignment Controls */}
                <div style={{ borderTop: "1px solid var(--line, #edf2f0)", paddingTop: "8px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedTeacherId(isSelected ? null : teacher.id)}
                    className="button button-small"
                    style={{
                      background: "transparent",
                      border: "1px solid var(--line, #dce4e1)",
                      fontSize: "11px",
                    }}
                  >
                    {isSelected ? "Баптауларды жабу" : "Пән / Сынып тағайындау"}
                  </button>
                </div>

                {/* Expanded assignment panel */}
                {isSelected && (
                  <div
                    style={{
                      padding: "12px",
                      borderRadius: "8px",
                      background: "rgba(36, 107, 120, 0.05)",
                      display: "grid",
                      gap: "10px",
                    }}
                  >
                    {/* Assign Subject */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "12px", fontWeight: 600, minWidth: "120px" }}>Пән тағайындау:</span>
                      <select
                        value={subjectToAssign}
                        onChange={(e) => setSubjectToAssign(e.target.value)}
                        className="chat-input"
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                      >
                        {subjects.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name} ({s.code})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssignSubject(teacher.id)}
                        disabled={actionLoading === `subj-${teacher.id}`}
                        className="button button-blue button-small"
                      >
                        Бекіту
                      </button>
                    </div>

                    {/* Assign Class */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "12px", fontWeight: 600, minWidth: "120px" }}>Сынып тағайындау:</span>
                      <select
                        value={classToAssign}
                        onChange={(e) => setClassToAssign(e.target.value)}
                        className="chat-input"
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name} ({c.academicYear})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssignClass(teacher.id)}
                        disabled={actionLoading === `cls-${teacher.id}`}
                        className="button button-blue button-small"
                      >
                        Бекіту
                      </button>
                    </div>

                    {/* Assign as Class Teacher */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "12px", fontWeight: 600, minWidth: "120px", color: "#2e7d32" }}>
                        Сынып жетекшісі ету:
                      </span>
                      <select
                        value={classTeacherClassId}
                        onChange={(e) => setClassTeacherClassId(e.target.value)}
                        className="chat-input"
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} сыныбы
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssignClassTeacher(teacher.id)}
                        disabled={actionLoading === `ct-${teacher.id}`}
                        className="button button-dark button-small"
                        style={{ background: "#2e7d32" }}
                      >
                        Сынып жетекші етіп тағайындау
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
