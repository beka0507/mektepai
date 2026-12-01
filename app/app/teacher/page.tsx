import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, FileText, Sparkles, UsersRound } from "lucide-react";
import { getTeacherSchedule } from "@/services/schedule";
import { getTeacherOverview } from "@/services/teachers/overview";

export const metadata: Metadata = { title: "Мұғалім панелі" };

export default async function TeacherDashboard() {
  const { data } = await getTeacherOverview();
  const {entries}=await getTeacherSchedule();
  const day=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(new Intl.DateTimeFormat("en-US",{weekday:"short",timeZone:"Asia/Almaty"}).format(new Date()))+1;
  const activeLessons=entries.filter(e=>e.weekday===day&&e.status!=="cancelled").map(e=>({...e,title:e.subject}));

  return (
    <>
      <div className="demo-heading">
        <div>
          <h1>Сәлем, {data.profile.firstName}!</h1>
          <p>Бүгінгі мұғалімдік жұмысыңа қысқаша шолу.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>

      <div className="demo-alert">
        <Sparkles size={15} /> Teacher Studio-да сабақ жоспарын жасап, жарияламас бұрын өзіңіз тексеріңіз.
      </div>

      <div className="teacher-stat-grid">
        <article className="demo-panel">
          <b>Бүгінгі сабақ</b>
          <strong>{activeLessons.length}</strong>
          <small>сабақ</small>
        </article>
        <article className="demo-panel">
          <b>Тексерілетін жұмыс</b>
          <strong>{data.pendingSubmissions}</strong>
          <small>тапсырма</small>
        </article>
        <article className="demo-panel">
          <b>Менің сыныптарым</b>
          <strong>{data.classes.length}</strong>
          <small>сынып</small>
        </article>
      </div>

      <div className="demo-grid">
        <section className="demo-panel">
          <h2>Бүгінгі сабақтар</h2>
          <p className="panel-caption">Сабақ, сынып және кабинет</p>
          {activeLessons.length===0&&<p className="studio-empty">Бүгін сабақ жоқ.</p>}
          {activeLessons.map((lesson) => (
            <div className="schedule-row" key={lesson.id}>
              <time>{lesson.startsAt}</time>
              <i />
              <span>
                <b>{lesson.title}</b>
                <small>{lesson.className} · {lesson.subject}</small>
              </span>
              <small>{lesson.room}</small>
            </div>
          ))}
        </section>

        <section className="demo-panel">
          <h2>Жылдам әрекеттер</h2>
          <div className="quick-list">
            <Link className="quick-link" href="/app/ai/studio">
              <Sparkles size={15} />
              <span>Teacher Studio</span>
              <ArrowRight size={13} />
            </Link>
            <Link className="quick-link" href="/app/teacher/my-class">
              <UsersRound size={15} />
              <span>Менің сыныбым (Жетекшілік)</span>
              <ArrowRight size={13} />
            </Link>
            <Link className="quick-link" href="/app/teacher/assignments">
              <ClipboardCheck size={15} />
              <span>Тапсырма жасау & тексеру</span>
              <ArrowRight size={13} />
            </Link>
            <Link className="quick-link" href="/app/teacher/attendance">
              <UsersRound size={15} />
              <span>Қатысуды белгілеу</span>
              <ArrowRight size={13} />
            </Link>
            <Link className="quick-link" href="/app/teacher/materials">
              <FileText size={15} />
              <span>Материал жүктеу</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>

      <section className="demo-panel">
        <h2>Сынып ескертулері</h2>
        {data.classAlerts.map((alert) => (
          <div className="teacher-alert" key={alert}>{alert}</div>
        ))}
      </section>
    </>
  );
}
