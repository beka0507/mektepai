import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Bell, BookOpenCheck, CalendarDays, UsersRound } from "lucide-react";
import { getAdminOverview } from "@/services/admin/overview";
import { getSchoolSchedule } from "@/services/schedule";
import { getStoredAnnouncements } from "@/services/academic-store";
import { getSchoolClasses, getSchoolSubjects, getSchoolTeachers } from "@/services/schools/operations";
import { ScheduleTimeline } from "@/components/schedule/schedule-timeline";
import { AdminAnnouncementsManager } from "@/components/admin/admin-announcements-manager";
import { AdminTeachersManager } from "@/components/admin/admin-teachers-manager";
import { AdminClassesManager } from "@/components/admin/admin-classes-manager";

export const metadata: Metadata = { title: "Deputy Director әкімшілігі" };

const names: Record<string, string> = {
  teachers: "Мұғалімдер",
  students: "Оқушылар",
  classes: "Сыныптар",
  schedule: "Мектеп кестесі",
  events: "Іс-шаралар",
  announcements: "Хабарландырулар",
  attendance: "Қатысу шолуы",
  analytics: "Операциялық аналитика",
};

export default async function DeputyPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const section = slug.join("/");
  const { data } = await getAdminOverview("DEPUTY");
  if (!section) return <Dashboard data={data} />;

  const title = names[section] ?? "Deputy бөлімі";

  if (section === "teachers") {
    const teachers = getSchoolTeachers();
    const classes = getSchoolClasses();
    const subjects = getSchoolSubjects();
    return (
      <>
        <div className="demo-breadcrumb">Deputy / Мұғалімдер</div>
        <div className="demo-heading">
          <div>
            <h1>Мұғалімдер контингенті</h1>
            <p>Оқу жүктемесі, пәндер мен сыныптарды операциялық үйлестіру.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <AdminTeachersManager initialTeachers={teachers} classes={classes} subjects={subjects} />
      </>
    );
  }

  if (section === "classes") {
    const classes = getSchoolClasses();
    return (
      <>
        <div className="demo-breadcrumb">Deputy / Сыныптар</div>
        <div className="demo-heading">
          <div>
            <h1>Сыныптар құрылымы</h1>
            <p>Параллельдер, сынып жетекшілері және оқушы саны.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <AdminClassesManager initialClasses={classes} />
      </>
    );
  }

  if (section === "schedule") {
    const schedule = await getSchoolSchedule();
    return (
      <>
        <div className="demo-breadcrumb">Deputy / Мектеп кестесі</div>
        <div className="demo-heading">
          <div>
            <h1>Мектеп кестесі</h1>
            <p>Операциялық кесте: күн, сынып, мұғалім және кабинет.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <ScheduleTimeline entries={schedule.entries} allowFilters />
      </>
    );
  }

  if (section === "announcements") {
    const announcements = getStoredAnnouncements();
    return (
      <>
        <div className="demo-breadcrumb">Deputy / Хабарландырулар</div>
        <div className="demo-heading">
          <div>
            <h1>Оқу бөлімінің хабарландырулары</h1>
            <p>Оқу процесі, БЖБ/ТЖБ және емтихандар бойынша хабарламалар жариялау.</p>
          </div>
          <div className="demo-date">ЖАЛПЫ БАЗА</div>
        </div>
        <AdminAnnouncementsManager initialAnnouncements={announcements} authorRole="DEPUTY" />
      </>
    );
  }

  const rows =
    section === "students"
      ? data.students
      : section === "events"
      ? data.events
      : [];

  return (
    <>
      <div className="demo-breadcrumb">Deputy / {title}</div>
      <div className="demo-heading">
        <div>
          <h1>{title}</h1>
          <p>Операциялық басқару кеңістігі.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      {rows.length ? (
        <section className="demo-panel">
          {rows.map((row) => (
            <div className="teacher-alert" key={row.id}>
              <b>{row.title}</b>
              <br />
              {row.description}
            </div>
          ))}
        </section>
      ) : (
        <div className="demo-note">
          Операциялық деректер өңделуде. Director-only ерекше баптаулары бұл кеңістікте көрсетілмейді.
        </div>
      )}
    </>
  );
}

function Dashboard({ data }: { data: Awaited<ReturnType<typeof getAdminOverview>>["data"] }) {
  return (
    <>
      <div className="demo-heading">
        <div>
          <h1>Сәлем, {data.profile.firstName}!</h1>
          <p>Оқу-тәрбие процесінің операциялық шолуы.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <div className="teacher-stat-grid">
        {[
          ["Оқушылар", data.stats.students],
          ["Мұғалімдер", data.stats.teachers],
          ["Сыныптар", data.stats.classes],
          ["Қатысу", `${data.stats.attendance}%`],
        ].map(([label, value]) => (
          <article className="demo-panel" key={String(label)}>
            <b>{label}</b>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="demo-grid">
        <section className="demo-panel">
          <h2>Жылдам сілтемелер</h2>
          <div className="quick-list">
            <Link className="quick-link" href="/app/deputy/schedule">
              <CalendarDays size={15} />
              Сабақ кестесі
            </Link>
            <Link className="quick-link" href="/app/deputy/teachers">
              <UsersRound size={15} />
              Мұғалімдер
            </Link>
            <Link className="quick-link" href="/app/deputy/classes">
              <BookOpenCheck size={15} />
              Сыныптар
            </Link>
            <Link className="quick-link" href="/app/deputy/announcements">
              <Bell size={15} />
              Хабарландырулар
            </Link>
            <Link className="quick-link" href="/app/deputy/analytics">
              <BarChart3 size={15} />
              Аналитика
            </Link>
          </div>
        </section>
        <section className="demo-panel">
          <h2>Жоспарланған іс-шаралар</h2>
          {data.events.map((event) => (
            <div className="teacher-alert" key={event.id}>
              {event.title}
              <br />
              <small>{event.description}</small>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
