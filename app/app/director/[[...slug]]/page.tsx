import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, BookOpenCheck, FileClock, ShieldAlert, UsersRound } from "lucide-react";
import { getAdminOverview } from "@/services/admin/overview";
import { getSchoolSchedule } from "@/services/schedule";
import { getStoredAnnouncements, getStoredEmergencyAlert } from "@/services/academic-store";
import {
  getAcademicYears,
  getSchoolClasses,
  getSchoolConfig,
  getSchoolRooms,
  getSchoolSubjects,
  getSchoolTeachers,
  getTerms,
} from "@/services/schools/operations";
import { ScheduleTimeline } from "@/components/schedule/schedule-timeline";
import { AdminAnnouncementsManager } from "@/components/admin/admin-announcements-manager";
import { AdminEmergencyManager } from "@/components/admin/admin-emergency-manager";
import { AdminSchoolManager } from "@/components/admin/admin-school-manager";
import { AdminTeachersManager } from "@/components/admin/admin-teachers-manager";
import { AdminClassesManager } from "@/components/admin/admin-classes-manager";
import { AdminSubjectsManager } from "@/components/admin/admin-subjects-manager";
import { AdminRoomsManager } from "@/components/admin/admin-rooms-manager";

export const metadata: Metadata = { title: "Director әкімшілігі" };

const names: Record<string, string> = {
  school: "Мектеп профилі",
  teachers: "Мұғалімдер",
  students: "Оқушылар",
  parents: "Ата-аналар",
  classes: "Сыныптар",
  schedule: "Мектеп кестесі",
  subjects: "Пәндер",
  rooms: "Кабинеттер",
  events: "Іс-шаралар",
  announcements: "Хабарландырулар",
  emergency: "Emergency Mode",
  analytics: "Аналитика",
  audit: "Audit / Security",
  settings: "Баптаулар",
};

export default async function DirectorPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const section = slug.join("/");
  const { data } = await getAdminOverview("DIRECTOR");
  if (!section) return <Dashboard data={data} />;

  const title = names[section] ?? "Director бөлімі";

  if (section === "school") {
    const school = getSchoolConfig();
    const years = getAcademicYears();
    const terms = getTerms();
    return (
      <>
        <div className="demo-breadcrumb">Director / Мектеп профилі</div>
        <div className="demo-heading">
          <div>
            <h1>Мектепті басқару және конфигурация</h1>
            <p>Мектеп брендингі, байланыс деректері және оқу күнтізбесі.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <AdminSchoolManager initialSchool={school} initialYears={years} initialTerms={terms} />
      </>
    );
  }

  if (section === "teachers") {
    const teachers = getSchoolTeachers();
    const classes = getSchoolClasses();
    const subjects = getSchoolSubjects();
    return (
      <>
        <div className="demo-breadcrumb">Director / Мұғалімдер</div>
        <div className="demo-heading">
          <div>
            <h1>Мұғалімдерді басқару</h1>
            <p>Тіркелген мұғалімдерді мақұлдау, пән бекіту және сынып жетекшілігін тағайындау.</p>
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
        <div className="demo-breadcrumb">Director / Сыныптар</div>
        <div className="demo-heading">
          <div>
            <h1>Сынып құрылымы</h1>
            <p>Сыныптар, параллельдер және оқушылардың қосылу кодтары.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <AdminClassesManager initialClasses={classes} />
      </>
    );
  }

  if (section === "subjects") {
    const subjects = getSchoolSubjects();
    return (
      <>
        <div className="demo-breadcrumb">Director / Пәндер</div>
        <div className="demo-heading">
          <div>
            <h1>Оқу пәндері</h1>
            <p>Мектептік оқу жоспарындағы бекітілген пәндер мен кодтар.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <AdminSubjectsManager initialSubjects={subjects} />
      </>
    );
  }

  if (section === "rooms") {
    const rooms = getSchoolRooms();
    return (
      <>
        <div className="demo-breadcrumb">Director / Кабинеттер</div>
        <div className="demo-heading">
          <div>
            <h1>Кабинеттер мен аудиториялар</h1>
            <p>Оқу кабинеттері, зертханалар және орын сыйымдылығы.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <AdminRoomsManager initialRooms={rooms} />
      </>
    );
  }

  if (section === "schedule") {
    const schedule = await getSchoolSchedule();
    return (
      <>
        <div className="demo-breadcrumb">Director / Мектеп кестесі</div>
        <div className="demo-heading">
          <div>
            <h1>Мектеп кестесі</h1>
            <p>Сынып, мұғалім, кабинет және статус бойынша canonical schedule.</p>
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
        <div className="demo-breadcrumb">Director / Хабарландырулар</div>
        <div className="demo-heading">
          <div>
            <h1>Мектептік хабарландырулар</h1>
            <p>Мектепке, оқушыларға, мұғалімдерге және ата-аналарға ресми хабарландыру жариялаңыз.</p>
          </div>
          <div className="demo-date">ЖАЛПЫ БАЗА</div>
        </div>
        <AdminAnnouncementsManager initialAnnouncements={announcements} authorRole="DIRECTOR" />
      </>
    );
  }

  if (section === "emergency") {
    const emergency = getStoredEmergencyAlert();
    return (
      <>
        <div className="demo-breadcrumb">Director / Emergency Mode</div>
        <div className="demo-heading">
          <div>
            <h1>Төтенше жағдай режимі</h1>
            <p>Қауіпсіздік дабылы, эвакуация және шұғыл нұсқаулықтарды басқару орталығы.</p>
          </div>
          <div className="demo-date">ЖАЛПЫ БАЗА</div>
        </div>
        <AdminEmergencyManager initialEmergency={emergency} />
      </>
    );
  }

  const rows =
    section === "students"
      ? data.students
      : section === "events"
      ? data.events
      : section === "audit"
      ? data.audit
      : [];

  return (
    <>
      <div className="demo-breadcrumb">Director / {title}</div>
      <div className="demo-heading">
        <div>
          <h1>{title}</h1>
          <p>Мектеп әкімшілігінің Director-only басқару кеңістігі.</p>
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
              {row.status && (
                <>
                  <br />
                  <small>{row.status}</small>
                </>
              )}
            </div>
          ))}
        </section>
      ) : (
        <div className="feature-cards">
          <article className="feature-card">
            <ShieldAlert size={17} />
            <h3>Director control</h3>
            <p>Бұл бөлім school-scoped server authorization және audit log арқылы қорғалады.</p>
          </article>
          <article className="feature-card">
            <FileClock size={17} />
            <h3>Audit</h3>
            <p>Сезімтал әкімшілік операциялар жазылады.</p>
          </article>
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
          <p>Мектептің толық әкімшілік шолуы.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <div className="teacher-stat-grid">
        {[
          ["Оқушылар", data.stats.students],
          ["Мұғалімдер", data.stats.teachers],
          ["Сыныптар", data.stats.classes],
          ["Қатысу", `${data.stats.attendance}%`],
          ["Белсенді оқушылар", data.stats.activeStudents],
          ["Teacher activity", `${data.stats.teacherActivity}%`],
        ].map(([label, value]) => (
          <article className="demo-panel" key={String(label)}>
            <b>{label}</b>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="demo-grid">
        <section className="demo-panel">
          <h2>Quick actions</h2>
          <div className="quick-list">
            <Link className="quick-link" href="/app/director/school">
              <BookOpenCheck size={15} />
              Мектеп параметрлері
            </Link>
            <Link className="quick-link" href="/app/director/teachers">
              <UsersRound size={15} />
              Мұғалімдерді басқару
            </Link>
            <Link className="quick-link" href="/app/director/classes">
              <BookOpenCheck size={15} />
              Сынып құрылымы
            </Link>
            <Link className="quick-link" href="/app/director/emergency">
              <ShieldAlert size={15} />
              Emergency Mode
            </Link>
            <Link className="quick-link" href="/app/director/analytics">
              <BarChart3 size={15} />
              Аналитика
            </Link>
          </div>
        </section>
        <section className="demo-panel">
          <h2>Алдағы іс-шаралар</h2>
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
