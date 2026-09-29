"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleDashed, Clock3, TriangleAlert } from "lucide-react";
import { formatKzDate } from "@/utils/format-date";
import type { Assignment, AssignmentStatus } from "@/types/student";

const statusMeta: Record<AssignmentStatus, { label: string; icon: typeof Clock3 }> = {
  PENDING: { label: "Күтілуде", icon: Clock3 },
  SUBMITTED: { label: "Тапсырылды", icon: CheckCircle2 },
  OVERDUE: { label: "Мерзімі өтті", icon: TriangleAlert },
  GRADED: { label: "Бағаланды", icon: CircleDashed },
};

const filters: Array<"ALL" | AssignmentStatus> = ["ALL", "PENDING", "SUBMITTED", "OVERDUE", "GRADED"];
const filterLabels: Record<string, string> = { ALL: "Барлығы", PENDING: "Күтілуде", SUBMITTED: "Тапсырылды", OVERDUE: "Мерзімі өтті", GRADED: "Бағаланды" };

export function AssignmentsList({ assignments }: { assignments: Assignment[] }) {
  const [filter, setFilter] = useState<"ALL" | AssignmentStatus>("ALL");
  const visible = filter === "ALL" ? assignments : assignments.filter((assignment) => assignment.status === filter);

  return (
    <>
      <div className="schedule-toggle">
        {filters.map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{filterLabels[value]}</button>)}
      </div>
      {visible.length ? (
        <div className="assignment-list">
          {visible.map((assignment) => {
            const meta = statusMeta[assignment.status];
            const Icon = meta.icon;
            return (
              <Link className="assignment-card" href={`/app/student/assignments/${assignment.id}`} key={assignment.id}>
                <span className={`assignment-status status-${assignment.status.toLowerCase()}`}><Icon size={14} /> {meta.label}</span>
                <b>{assignment.title}</b>
                <small>{assignment.subject}{assignment.dueAt ? ` · Мерзімі: ${formatKzDate(assignment.dueAt)}` : ""}</small>
              </Link>
            );
          })}
        </div>
      ) : <p className="studio-empty">Бұл санатта тапсырма жоқ.</p>}
    </>
  );
}
