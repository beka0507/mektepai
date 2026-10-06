import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, BookOpenCheck, CalendarDays, ClipboardCheck, Users } from "lucide-react";
import { getParentChildren, getParentNotifications, getParentProfile } from "@/services/parents/overview";

export const metadata: Metadata = { title: "Ата-ана панелі" };

export default async function ParentDashboard() {
  const [{ profile }, { children }, { notifications }] = await Promise.all([
    getParentProfile(),
    getParentChildren(),
    getParentNotifications(),
  ]);

  const approvedChild = children.find((item) => item.status === "APPROVED");
  const greetingName = profile.firstName || "Құрметті ата-ана";

  return (
    <>
      <div className="demo-breadcrumb">Ата-ана / Басты бет</div>
      <div className="demo-heading">
        <div>
          <h1>Сәлем, {greetingName}!</h1>
          <p>
            {approvedChild
              ? `${approvedChild.student.firstName} туралы бүгінгі оқу шолуы.`
              : "Балаларыңыздың оқу барысын бақылаңыз."}
          </p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>

      <div className="demo-alert">
        <Bell size={15} /> Ата-ана тек мектеп мақұлдаған баласының үлгерімі мен қатысуын бақылай алады.
      </div>

      {approvedChild ? (
        <>
          <section className="demo-panel">
            <h2>
              {approvedChild.student.firstName} {approvedChild.student.lastName} · {approvedChild.student.className ?? "Сынып"}
            </h2>
            <p className="panel-caption">Бүгінгі кесте, баға және тапсырмаға жылдам өту</p>
            <div className="quick-list">
              <Link className="quick-link" href={`/app/parent/children/${approvedChild.student.userId}`}>
                <BookOpenCheck size={15} />
                <span>Баланың толық академиялық шолуы</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/parent/schedule">
                <CalendarDays size={15} />
                <span>Бүгінгі сабақ кестесі</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/parent/grades">
                <BookOpenCheck size={15} />
                <span>Соңғы бағалар мен тоқсандық қорытынды</span>
                <ArrowRight size={13} />
              </Link>
              <Link className="quick-link" href="/app/parent/assignments">
                <ClipboardCheck size={15} />
                <span>Үй тапсырмалары және мерзімдер</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </section>

          <section className="demo-panel" style={{ marginTop: 14 }}>
            <h2>Мектеп хабарламалары</h2>
            <p className="panel-caption">Ресми жаңалықтар мен ескертулер</p>
            {notifications.slice(0, 3).map((item) => (
              <div className="teacher-alert" key={item.id} style={{ marginBottom: 8 }}>
                <b>{item.title}</b>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "var(--muted)" }}>{item.description}</p>
              </div>
            ))}
          </section>
        </>
      ) : (
        <section className="demo-panel" style={{ textAlign: "center", padding: "36px 20px" }}>
          <Users size={32} style={{ margin: "0 auto 12px", color: "var(--blue)" }} />
          <h2>Мақұлданған оқушы табылмады</h2>
          <p className="panel-caption" style={{ maxWidth: 400, margin: "6px auto 16px" }}>
            Балаңыздың оқу үлгерімін көру үшін алдымен оқушыны қосып, мектеп әкімшілігінің немесе сынып жетекшісінің мақұлдауын күтіңіз.
          </p>
          <Link className="button button-blue" href="/app/parent/children">
            Бала қосу өтінімін жіберу
          </Link>
        </section>
      )}
    </>
  );
}
