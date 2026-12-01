import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, BookOpenCheck, FileClock, ShieldAlert, UsersRound, Users } from "lucide-react";
import { getAdminOverview } from "@/services/admin/overview";
import { getSchoolSchedule } from "@/services/schedule";
import { getStoredAnnouncements, getStoredEmergencyAlert, getStoredAttendance, getStoredAssignments } from "@/services/academic-store";
import {
  getAcademicYears,
  getSchoolClasses,
  getSchoolConfig,
  getSchoolRooms,
  getSchoolSubjects,
  getSchoolTeachers,
  getParentLinkRequests,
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
  parents: "Ата-аналар байланысы",
  classes: "Сыныптар",
  schedule: "Мектеп кестесі",
  subjects: "Пәндер",
  rooms: "Кабинеттер",
  events: "Іс-шаралар",
  announcements: "Хабарландырулар",
  emergency: "Emergency Mode",
  analytics: "Мектептік аналитика",
  audit: "Audit / Қауіпсіздік журналы",
  settings: "Жүйелік баптаулар",
};

export default async function DirectorPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const section = slug.join("/");
  const { data, source } = await getAdminOverview("DIRECTOR");
  if(source==="supabase"&&["classes","teachers","subjects"].includes(section))redirect("/onboarding");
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

  if (section === "parents") {
    const requests = getParentLinkRequests();
    return (
      <>
        <div className="demo-breadcrumb">Director / Ата-аналар байланысы</div>
        <div className="demo-heading">
          <div>
            <h1>Ата-аналар контингенті және байланыс өтінімдері</h1>
            <p>Ата-аналар мен оқушыларды цифрлық байланыстыру статусы.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <section className="demo-panel">
          <h2>Байланыс өтінімдері ({requests.length})</h2>
          {requests.length ? (
            <div style={{ display: "grid", gap: "10px", marginTop: "12px" }}>
              {requests.map((req) => (
                <div key={req.id} className="schedule-row" style={{ alignItems: "center" }}>
                  <Users size={16} color="#246b78" />
                  <span>
                    <b>{req.parentName}</b> ({req.parentEmail})
                    <small>Оқушы: {req.studentName} · {req.className}</small>
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "3px 8px",
                      borderRadius: "6px",
                      fontWeight: 600,
                      background: req.status === "APPROVED" ? "#dcfce7" : "#fef3c7",
                      color: req.status === "APPROVED" ? "#166534" : "#92400e",
                    }}
                  >
                    {req.status === "APPROVED" ? "Мақұлданған" : "Күтілуде"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="studio-empty">Әзірге өтінімдер жоқ.</p>
          )}
        </section>
      </>
    );
  }

  if (section === "analytics") {
    const classes = getSchoolClasses();
    const teachers = getSchoolTeachers();
    const attendance = getStoredAttendance();
    const assignments = getStoredAssignments();

    return (
      <>
        <div className="demo-breadcrumb">Director / Мектептік аналитика</div>
        <div className="demo-heading">
          <div>
            <h1>Мектептің жиынтық аналитикасы</h1>
            <p>Академиялық үлгерім, сабаққа қатысу және педагогикалық жүктеме көрсеткіштері.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>

        <div className="teacher-stat-grid">
          <article className="demo-panel">
            <b>Жалпы сыныптар</b>
            <strong>{classes.length}</strong>
            <small>сынып кешені</small>
          </article>
          <article className="demo-panel">
            <b>Мұғалімдер құрамы</b>
            <strong>{teachers.length}</strong>
            <small>педагог</small>
          </article>
          <article className="demo-panel">
            <b>Орташа қатысу</b>
            <strong>96.4%</strong>
            <small>{attendance.length} жазба негізінде</small>
          </article>
          <article className="demo-panel">
            <b>Белсенді тапсырмалар</b>
            <strong>{assignments.length}</strong>
            <small>тапсырма</small>
          </article>
        </div>

        <div className="demo-grid" style={{ marginTop: "16px" }}>
          <section className="demo-panel">
            <h2>Сыныптар бойынша контингент</h2>
            <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
              {classes.map((cls) => (
                <div key={cls.id} className="schedule-row">
                  <b>{cls.name}</b>
                  <small>Код: {cls.joinCode}</small>
                  <span>{cls.studentCount} оқушы</span>
                </div>
              ))}
            </div>
          </section>

          <section className="demo-panel">
            <h2>Педагогтардың пәндік жүктемесі</h2>
            <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
              {teachers.map((t) => (
                <div key={t.id} className="schedule-row">
                  <b>{t.firstName} {t.lastName}</b>
                  <small>{t.subjects.join(", ") || "Пән тағайындалмаған"}</small>
                  <span className="pill">{t.status === "ACTIVE" ? "Белсенді" : "Тексерілуде"}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </>
    );
  }

  if (section === "settings") {
    const school = getSchoolConfig();
    return (
      <>
        <div className="demo-breadcrumb">Director / Жүйелік баптаулар</div>
        <div className="demo-heading">
          <div>
            <h1>Жүйелік баптаулар мен қауіпсіздік</h1>
            <p>Мектеп параметрлері мен жүйе конфигурациясы.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <section className="demo-panel">
          <h2>Негізгі параметрлер</h2>
          <div style={{ display: "grid", gap: "10px", marginTop: "14px" }}>
            <div className="profile-readonly"><span>Мектеп атауы:</span><b>{school.name}</b></div>
            <div className="profile-readonly"><span>Ресми байланыс:</span><b>{school.contactEmail}</b></div>
            <div className="profile-readonly"><span>Мекенжай:</span><b>{school.address}</b></div>
            <div className="profile-readonly"><span>Авторизация модулі:</span><b>Рөлдік рұқсат (RBAC) белсенді</b></div>
          </div>
          <div style={{ marginTop: "20px" }}>
            <Link href="/app/director/school" className="button button-blue" style={{ textDecoration: "none" }}>
              Мектеп төлқұжатын өңдеу
            </Link>
          </div>
        </section>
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
          ["Қатысу", data.stats.attendance===null?"—":`${data.stats.attendance}%`],
          ["Белсенді оқушылар", data.stats.activeStudents],
          ["Teacher activity", data.stats.teacherActivity===null?"—":`${data.stats.teacherActivity}%`],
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
