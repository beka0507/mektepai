import type { Metadata } from "next";
import { getTeacherSchedule } from "@/services/schedule";
import { ScheduleTimeline } from "@/components/schedule/schedule-timeline";

export const metadata: Metadata = { title: "Мұғалім сабақтары" };
export default async function TeacherLessonsPage() { const { entries } = await getTeacherSchedule(); return <><div className="demo-breadcrumb">Мұғалім / Сабақтар</div><div className="demo-heading"><div><h1>Сабақтар</h1><p>Мектептің ресми кестесінен сабақтарыңыз.</p></div><div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div></div><ScheduleTimeline entries={entries} allowFilters /></>; }
