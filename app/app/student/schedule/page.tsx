import type { Metadata } from "next";
import { getStudentSchedule } from "@/services/students/schedule";
import { ScheduleView } from "@/components/student/schedule-view";

export const metadata: Metadata = { title: "Сабақ кестесі" };

export default async function StudentSchedulePage() {
  const { lessons, source } = await getStudentSchedule();

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Сабақ кестесі</div>
      <div className="demo-heading"><div><h1>Сабақ кестесі</h1><p>Күндік және апталық режимде қара.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      {lessons.length ? <ScheduleView lessons={lessons} /> : <p className="studio-empty">Әзірге кесте қосылмаған.</p>}
    </>
  );
}
