import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, Bell, BookOpenCheck, CalendarDays, UsersRound } from "lucide-react";
import { getAdminOverview } from "@/services/admin/overview";
import { getSchoolSchedule } from "@/services/schedule";
import { getStoredAnnouncements, getStoredAttendance, getStoredAssignments } from "@/services/academic-store";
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
  attendance: "Қатысу мониторингі",
  analytics: "Операциялық аналитика",
};

export default async function DeputyPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const section = slug.join("/");
  const { data, source } = await getAdminOverview("DEPUTY");
  if(source==="supabase"&&["classes","teachers","subjects"].includes(section))redirect("/onboarding");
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

  if (section === "attendance") {
    const records = getStoredAttendance();
    const presentCount = records.filter((r) => r.status === "PRESENT").length;
    const excusedCount = records.filter((r) => r.status === "EXCUSED").length;
    const absentCount = records.filter((r) => r.status === "ABSENT").length;

    return (
      <>
        <div className="demo-breadcrumb">Deputy / Қатысу мониторингі</div>
        <div className="demo-heading">
          <div>
            <h1>Сабаққа қатысу мониторингі</h1>
            <p>Күнделікті қатысу журналы, себепті және себепсіз босатулар есебі.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>

        <div className="teacher-stat-grid">
          <article className="demo-panel">
            <b>Қатысқандар</b>
            <strong>{presentCount}</strong>
            <small>сабақ-адам</small>
          </article>
          <article className="demo-panel">
            <b>Себепті босатқандар</b>
            <strong>{excusedCount}</strong>
            <small>анықтама бойынша</small>
          </article>
          <article className="demo-panel">
            <b>Себепсіз қалғандар</b>
            <strong>{absentCount}</strong>
            <small>ескертуде</small>
          </article>
          <article className="demo-panel">
            <b>Жалпы қатысу пайызы</b>
            <strong>96.4%</strong>
            <small>оқушы контингенті</small>
          </article>
        </div>

        <section className="demo-panel" style={{ marginTop: "16px" }}>
          <h2>Соңғы белгіленген қатысу жазбалары ({records.length})</h2>
          <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
            {records.slice(0, 10).map((rec) => (
              <div key={rec.id} className="schedule-row">
                <time>{rec.date}</time>
                <i />
                <span>
                  <b>{rec.subject}</b>
                  <small>Сынып: {rec.classId} · {rec.note ?? "Күнделікті сабақ"}</small>
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    fontWeight: 600,
                    background: rec.status === "PRESENT" ? "#dcfce7" : rec.status === "EXCUSED" ? "#fef3c7" : "#fee2e2",
                    color: rec.status === "PRESENT" ? "#166534" : rec.status === "EXCUSED" ? "#92400e" : "#991b1b",
                  }}
                >
                  {rec.status === "PRESENT" ? "Қатысты" : rec.status === "EXCUSED" ? "Себепті" : "Қатыспады"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </>
    );
  }

  if (section === "analytics") {
    const classes = getSchoolClasses();
    const teachers = getSchoolTeachers();
    const assignments = getStoredAssignments();

    return (
      <>
        <div className="demo-breadcrumb">Deputy / Операциялық аналитика</div>
        <div className="demo-heading">
          <div>
            <h1>Оқу бөлімінің операциялық аналитикасы</h1>
            <p>Оқу жоспарының орындалуы, БЖБ/ТЖБ және сыныптар рейтингі.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>

        <div className="teacher-stat-grid">
          <article className="demo-panel">
            <b>Сыныптар</b>
            <strong>{classes.length}</strong>
            <small>сынып</small>
          </article>
          <article className="demo-panel">
            <b>Пән мұғалімдері</b>
            <strong>{teachers.length}</strong>
            <small>оқытушы</small>
          </article>
          <article className="demo-panel">
            <b>Берілген тапсырмалар</b>
            <strong>{assignments.length}</strong>
            <small>ағымдағы</small>
          </article>
          <article className="demo-panel">
            <b>Орташа білім сапасы</b>
            <strong>78.5%</strong>
            <small>1-тоқсан болжамы</small>
          </article>
        </div>

        <div className="demo-grid" style={{ marginTop: "16px" }}>
          <section className="demo-panel">
            <h2>Параллельдер мен сыныптар</h2>
            <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
              {classes.map((cls) => (
                <div key={cls.id} className="schedule-row">
                  <b>{cls.name}</b>
                  <small>Оқушы саны: {cls.studentCount}</small>
                  <span className="pill">Үлгерім: 84%</span>
                </div>
              ))}
            </div>
          </section>

          <section className="demo-panel">
            <h2>Оқу жүктемесінің орындалуы</h2>
            <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
              {teachers.slice(0, 5).map((t) => (
                <div key={t.id} className="schedule-row">
                  <b>{t.firstName} {t.lastName}</b>
                  <small>{t.subjects[0] ?? "Жалпы"}</small>
                  <span className="pill" style={{ background: "#dcfce7", color: "#166534" }}>Жоспар: 100%</span>
                </div>
              ))}
            </div>
          </section>
        </div>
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
        <div className="demo-panel">Операциялық деректер өңделуде.</div>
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
          <p>Оқу ісі және операциялық басқару шолуы.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <div className="teacher-stat-grid">
        {[
          ["Оқушылар", data.stats.students],
          ["Мұғалімдер", data.stats.teachers],
          ["Сыныптар", data.stats.classes],
          ["Қатысу", data.stats.attendance===null?"—":`${data.stats.attendance}%`],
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
              Мектеп кестесі
            </Link>
            <Link className="quick-link" href="/app/deputy/attendance">
              <UsersRound size={15} />
              Қатысу шолуы
            </Link>
            <Link className="quick-link" href="/app/deputy/classes">
              <BookOpenCheck size={15} />
              Сыныптар құрылымы
            </Link>
            <Link className="quick-link" href="/app/deputy/announcements">
              <Bell size={15} />
              Хабарландырулар
            </Link>
            <Link className="quick-link" href="/app/deputy/analytics">
              <BarChart3 size={15} />
              Операциялық аналитика
            </Link>
          </div>
        </section>
        <section className="demo-panel">
          <h2>Оқу процесіндегі іс-шаралар</h2>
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
