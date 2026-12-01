import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Calendar,
  Clock,
  GraduationCap,
  MapPin,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { getStudentProfile } from "@/services/students/profile";
import { getStudentSchedule } from "@/services/students/schedule";
import { getStudentAssignments } from "@/services/students/assignments";
import { getStudentGrades } from "@/services/students/grades";
import { getStudentAttendance } from "@/services/students/attendance";
import { getStudentProgress } from "@/services/students/progress";
import { formatKzDate } from "@/utils/format-date";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";

export const metadata: Metadata = { title: "Оқушы кабинеті" };

const statusLabels: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Орындалуда", className: "status-pending" },
  SUBMITTED: { label: "Тапсырылды", className: "status-submitted" },
  OVERDUE: { label: "Мерзімі өтті", className: "status-overdue" },
  GRADED: { label: "Бағаланды", className: "status-graded" },
};

export default async function StudentDashboardPage() {
  const [
    { profile },
    { lessons },
    { assignments },
    { grades },
    { records },
    { streak },
  ] = await Promise.all([
    getStudentProfile(),
    getStudentSchedule(),
    getStudentAssignments(),
    getStudentGrades(),
    getStudentAttendance(),
    getStudentProgress(),
  ]);

  // Determine current day of week (1: Monday .. 5: Friday)
  const currentDay = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(new Intl.DateTimeFormat("en-US",{weekday:"short",timeZone:"Asia/Almaty"}).format(new Date()));
  const currentWeekday = currentDay === 0 ? 7 : currentDay;
  const todayLessons = lessons.filter((l) => l.dayOfWeek === currentWeekday);
  const displayLessons = todayLessons;

  // Statistics calculation
  const pendingAssignments = assignments.filter((a) => a.status === "PENDING" || a.status === "OVERDUE");
  const present = records.filter((r) => r.status === "PRESENT").length;
  const excused = records.filter((r) => r.status === "EXCUSED").length;
  const attendanceRate = records.length ? Math.round(((present + excused) / records.length) * 100) : null;
  const avgGrade = grades.length ? Math.round(grades.reduce((sum, g) => sum + g.value, 0) / grades.length) : null;

  const greetingName = profile.firstName ? `${profile.firstName}!` : "Оқушы!";
  const className = profile.className ?? "Тағайындалмаған";

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Оқушы кабинеті</div>
      <div className="demo-heading">
        <div>
          <h1>Сәлем, {greetingName}</h1>
          <p>Қайырлы күн! Бүгінгі сабақтарың, тапсырмаларың мен оқу көрсеткіштерің.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>

      {/* MektepAI AI Assistant Card */}
      <section className="demo-panel" style={{ marginTop: 16, borderColor: "#3ba4b2", background: "linear-gradient(135deg, rgba(36, 107, 120, 0.06), rgba(211, 237, 129, 0.12))" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 700, color: "#246b78", marginBottom: 6 }}>
              <Sparkles size={16} /> MektepAI AI Көмекшісі
            </div>
            <h2 style={{ fontSize: 16, margin: "0 0 6px", fontWeight: 700 }}>
              Сұрағың бар ма? Сабақ, тапсырма немесе кесте бойынша көмек ал!
            </h2>
            <p style={{ margin: 0, fontSize: 11, color: "var(--muted)", lineHeight: 1.6 }}>
              «Бүгін қандай сабақ?», «Информатикадан үй тапсырмасы қандай?», «Физика заңын қарапайым түсіндір» деп сұра немесе тақырыптық тест тапсыр.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/app/ai/assistant" className="button button-blue" style={{ minHeight: 38, fontSize: 11 }}>
              <Bot size={14} /> AI көмекшімен сөйлесу
            </Link>
            <Link href="/app/ai/tutor" className="button button-dark" style={{ minHeight: 38, fontSize: 11 }}>
              <Sparkles size={14} /> AI Тьютор
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <div className="feature-cards" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginTop: 16 }}>
        <article className="feature-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Calendar size={18} />
            <span style={{ fontSize: 9, color: "var(--muted)" }}>Кесте</span>
          </div>
          <h3 style={{ fontSize: 11, margin: "8px 0 2px" }}>Бүгінгі сабақ</h3>
          <p style={{ fontSize: 18, fontWeight: 700, color: "var(--ink)", margin: 0 }}>
            {displayLessons.length} <small style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)" }}>сабақ</small>
          </p>
        </article>

        <article className="feature-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Clock size={18} />
            <span style={{ fontSize: 9, color: "var(--muted)" }}>Тапсырма</span>
          </div>
          <h3 style={{ fontSize: 11, margin: "8px 0 2px" }}>Орындалуы тиіс</h3>
          <p style={{ fontSize: 18, fontWeight: 700, color: pendingAssignments.length > 0 ? "#bb754b" : "#367b82", margin: 0 }}>
            {pendingAssignments.length} <small style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)" }}>тапсырма</small>
          </p>
        </article>

        <article className="feature-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <UserCheck size={18} />
            <span style={{ fontSize: 9, color: "var(--muted)" }}>Қатысу</span>
          </div>
          <h3 style={{ fontSize: 11, margin: "8px 0 2px" }}>Қатысу пайызы</h3>
          <p style={{ fontSize: 18, fontWeight: 700, color: "var(--ink)", margin: 0 }}>
            {attendanceRate === null ? "—" : `${attendanceRate}%`}
          </p>
        </article>

        <article className="feature-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <TrendingUp size={18} />
            <span style={{ fontSize: 9, color: "var(--muted)" }}>Үлгерім</span>
          </div>
          <h3 style={{ fontSize: 11, margin: "8px 0 2px" }}>Орташа баға</h3>
          <p style={{ fontSize: 18, fontWeight: 700, color: "var(--ink)", margin: 0 }}>
            {avgGrade === null ? "—" : `${avgGrade}%`}
          </p>
        </article>
      </div>

      {/* Main Grid */}
      <div className="demo-grid" style={{ marginTop: 16 }}>
        {/* Left Column: Schedule + Assignments */}
        <div style={{ display: "grid", gap: 14 }}>
          {/* Today's Schedule */}
          <section className="demo-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <h2>Бүгінгі сабақ кестесі</h2>
                <p className="panel-caption" style={{ margin: "2px 0 0" }}>Уақыты, кабинеті және пән мұғалімі</p>
              </div>
              <Link href="/app/student/schedule" style={{ fontSize: 10, fontWeight: 600, color: "#246b78", display: "inline-flex", alignItems: "center", gap: 4 }}>
                Толық кесте <ArrowRight size={12} />
              </Link>
            </div>
            {displayLessons.length > 0 ? (
              displayLessons.map((lesson) => (
                <div className="schedule-row" key={lesson.id}>
                  <time>{lesson.startsAt.slice(0, 5)}</time>
                  <i />
                  <span>
                    <b>{lesson.subject}</b>
                    <small>{lesson.teacher} · {lesson.room} кабинет</small>
                  </span>
                  <small style={{ fontSize: 9, color: "var(--muted)" }}>
                    {lesson.startsAt.slice(0, 5)} – {lesson.endsAt.slice(0, 5)}
                  </small>
                </div>
              ))
            ) : (
              <p className="studio-empty" style={{ minHeight: 100 }}>Бүгінге сабақ кестесі жоқ.</p>
            )}
          </section>

          {/* Upcoming Assignments */}
          <section className="demo-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <h2>Алдағы үй тапсырмалары</h2>
                <p className="panel-caption" style={{ margin: "2px 0 0" }}>Тапсырмалар, мерзімдер және орындалу күйі</p>
              </div>
              <Link href="/app/student/assignments" style={{ fontSize: 10, fontWeight: 600, color: "#246b78", display: "inline-flex", alignItems: "center", gap: 4 }}>
                Барлық тапсырмалар <ArrowRight size={12} />
              </Link>
            </div>
            {assignments.length > 0 ? (
              assignments.slice(0, 4).map((assignment) => {
                const statusMeta = statusLabels[assignment.status] ?? { label: assignment.status, className: "status-pending" };
                return (
                  <div className="assignment-row" key={assignment.id} style={{ padding: "10px 0" }}>
                    <div style={{ minWidth: 0 }}>
                      <b style={{ fontSize: 11, display: "block" }}>{assignment.title}</b>
                      <small style={{ color: "var(--muted)", fontSize: 9 }}>
                        {assignment.subject} · {assignment.dueAt ? `Мерзімі: ${formatKzDate(assignment.dueAt)}` : "Мерзімі белгіленбеген"}
                      </small>
                    </div>
                    <span className={`pill ${statusMeta.className}`}>
                      {statusMeta.label}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="studio-empty" style={{ minHeight: 100 }}>Әзірге берілген тапсырма жоқ.</p>
            )}
          </section>
        </div>

        {/* Right Column: Quick Navigation & Profile Card */}
        <div style={{ display: "grid", gap: 14 }}>
          {/* Quick Links */}
          <section className="demo-panel">
            <h2>Жылдам әрекеттер</h2>
            <p className="panel-caption">Оқу бөлімдеріне жедел өту</p>
            <div className="quick-list">
              <Link className="quick-link" href="/app/ai/assistant">
                <Bot size={15} />
                <span>AI Көмекші (Сұрақ-жауап)</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/ai/tutor">
                <Sparkles size={15} />
                <span>AI Тьютор (Жаттығу)</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/student/schedule">
                <Calendar size={15} />
                <span>Сабақ кестесі</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/student/grades">
                <GraduationCap size={15} />
                <span>Бағалар журналы</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/student/attendance">
                <UserCheck size={15} />
                <span>Қатысу статистикасы</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/student/achievements">
                <Award size={15} />
                <span>Жетістіктер</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/student/community">
                <Users size={15} />
                <span>Мектеп өмірі мен үйірмелер</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/map">
                <MapPin size={15} />
                <span>Интерактивті мектеп картасы</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </section>

          {/* Student Status Card */}
          <section className="demo-panel">
            <h2>Оқу күйі және сынып</h2>
            <p className="panel-caption">Жеке ақпарат пен академиялық байланыс</p>
            <div className="profile-readonly">
              <span>Сынып</span>
              <b>{className}</b>
            </div>
            <div className="profile-readonly">
              <span>Мектеп</span>
              <b>{profile.schoolName || DEFAULT_SCHOOL_NAME}</b>
            </div>
            <div className="profile-readonly">
              <span>Оқу сериясы (Streak)</span>
              <b style={{ color: "#246b78" }}>{streak} күн қатарынан</b>
            </div>
            <div style={{ marginTop: 12 }}>
              <Link href="/app/student/profile" className="button button-dark" style={{ width: "100%", minHeight: 36, fontSize: 10 }}>
                Жеке профильді өңдеу
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
