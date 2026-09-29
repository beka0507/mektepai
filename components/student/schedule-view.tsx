"use client";

import { useState } from "react";
import type { ScheduleLesson } from "@/types/student";

const dayLabels = ["", "Дүйсенбі", "Сейсенбі", "Сәрсенбі", "Бейсенбі", "Жұма", "Сенбі", "Жексенбі"];

export function ScheduleView({ lessons }: { lessons: ScheduleLesson[] }) {
  const isoDay = new Date().getDay();
  const today = isoDay === 0 ? 7 : isoDay;
  const [mode, setMode] = useState<"day" | "week">("day");

  const todayLessons = lessons.filter((lesson) => lesson.dayOfWeek === today).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const byDay = new Map<number, ScheduleLesson[]>();
  lessons.forEach((lesson) => {
    const list = byDay.get(lesson.dayOfWeek) ?? [];
    list.push(lesson);
    byDay.set(lesson.dayOfWeek, list);
  });

  return (
    <>
      <div className="schedule-toggle">
        <button type="button" aria-pressed={mode === "day"} onClick={() => setMode("day")}>Күндік</button>
        <button type="button" aria-pressed={mode === "week"} onClick={() => setMode("week")}>Апталық</button>
      </div>
      {mode === "day" ? (
        <section className="demo-panel">
          <h2>{dayLabels[today]}</h2>
          <p className="panel-caption">{todayLessons.length ? `${todayLessons.length} сабақ` : "Демалыс күні"}</p>
          {todayLessons.length ? todayLessons.map((lesson) => (
            <div className="schedule-row" key={lesson.id}><time>{lesson.startsAt}</time><i /><span><b>{lesson.subject}</b><small>{lesson.teacher || "Мұғалім тағайындалмаған"}</small></span><small>{lesson.room ? `${lesson.room}-каб.` : ""}</small></div>
          )) : <p className="studio-empty">Бүгінге сабақтар жоқ.</p>}
        </section>
      ) : (
        <div className="week-grid">
          {[1, 2, 3, 4, 5].map((day) => {
            const dayLessons = (byDay.get(day) ?? []).slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt));
            return (
              <section className="demo-panel" key={day}>
                <h2>{dayLabels[day]}</h2>
                {dayLessons.length ? dayLessons.map((lesson) => (
                  <div className="schedule-row" key={lesson.id}><time>{lesson.startsAt}</time><i /><span><b>{lesson.subject}</b><small>{lesson.room ? `${lesson.room}-каб.` : ""}</small></span></div>
                )) : <p className="studio-empty">Сабақ жоқ.</p>}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
