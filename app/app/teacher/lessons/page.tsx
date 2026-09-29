import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { DEMO_TEACHER_LESSONS } from "@/lib/demo/teacher";

export const metadata: Metadata = { title: "Мұғалім сабақтары" };
export default function TeacherLessonsPage() { return <><div className="demo-breadcrumb">Мұғалім / Сабақтар</div><div className="demo-heading"><div><h1>Сабақтар</h1><p>Сабақ, тақырып, сынып, кабинет және уақыт.</p></div><div className="demo-date">ДЕМО ДЕРЕК</div></div><section className="demo-panel">{DEMO_TEACHER_LESSONS.map((lesson) => <div className="schedule-row" key={lesson.id}><CalendarDays size={15} /><span><b>{lesson.title}</b><small>{lesson.subject} · {lesson.className} · {lesson.room}-кабинет</small></span><time>{lesson.startsAt.slice(0, 10)} · {lesson.startsAt.slice(11, 16)}</time></div>)}</section></>; }
