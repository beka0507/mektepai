import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Bell, BookOpenCheck, CalendarDays, ChartNoAxesCombined, ClipboardCheck, Compass, FileText, Map, ShieldCheck, Sparkles } from "lucide-react";
import { DemoChat } from "@/components/demo-chat";
import { StudioDemo } from "@/components/studio-demo";

const links = [["Басты бет", "/app", Compass], ["AI көмекші", "/app/ai/assistant", Sparkles], ["Оқу көмекшісі", "/app/ai/tutor", BookOpenCheck], ["Сабақ кестесі", "/app/student/schedule", CalendarDays], ["Тапсырмалар", "/app/student/assignments", ClipboardCheck], ["Бағалар", "/app/student/grades", ChartNoAxesCombined], ["Мектеп картасы", "/app/map", Map], ["Хабарламалар", "/app/notifications", Bell]] as const;
const pages: Record<string, [string, string]> = {
  "ai/assistant": ["AI мектеп көмекшісі", "Мектеп дерегі немесе сабақ туралы сұра."], "ai/tutor": ["AI оқу көмекшісі", "Тақырыпты түсіндіріп, шағын жаттығумен бекіт."], "ai/studio": ["Мұғалім студиясы", "Сабақ жоспарының жобасын қарап, өңде."],
  "student/schedule": ["Сабақ кестесі", "8А сыныбының демо кестесі."], "student/assignments": ["Үй тапсырмасы", "Алдағы тапсырмалар мен мерзімдер."], "student/grades": ["Бағалар мен прогресс", "Үлгі оқу көрсеткіштері."],
  map: ["Мектеп картасы", "Кабинеттер мен демо бағыт."], notifications: ["Хабарламалар", "Мектептегі соңғы жаңалықтар."], teacher: ["Мұғалім кеңістігі", "Сабақтар, сынып жұмысы және оқу құралдары."], parent: ["Ата-ана кеңістігі", "Балаңыздың оқу барысының үлгі көрінісі."], deputy: ["Оқу ісі кеңістігі", "Мектептің күнделікті жұмысын шолу."], director: ["Мектеп басқаруы", "Мектеп құрылымы мен демо көрсеткіштері."],
  "director/knowledge-base": ["Мектеп құжаттары", "AI жауаптарына арналған үлгі құжаттар."], "director/analytics": ["Мектеп аналитикасы", "Қатысу мен оқу барысының үлгі деректері."], settings: ["Баптаулар", "Тіл, көрініс және хабарландыру баптаулары."],
};
const timetable = [["08:00", "Математика", "Ә. Нұрланова", "204"], ["09:00", "Физика", "Б. Сейітов", "108"], ["10:00", "Информатика", "Д. Қасымова", "305"], ["11:00", "Қазақ тілі", "А. Омарова", "212"]] as const;

function Sidebar({ current }: { current: string }) {
  return <aside className="demo-sidebar"><div className="demo-school"><span className="school-avatar">М</span><span><b>MektepAI Demo</b><small>Демо мектеп · 8А сыныбы</small></span></div><div className="role-caption">ОҚУШЫ КЕҢІСТІГІ</div><nav className="demo-nav">{links.map(([label, path, Icon]) => <Link key={path} href={path} aria-current={current === path ? "page" : undefined}><Icon />{label}</Link>)}</nav><div className="demo-user"><span className="user-avatar">Е</span><span><b>Ерасыл (демо)</b><small>Оқушы · 8А</small></span></div></aside>;
}

function Dashboard() {
  return <><div className="demo-heading"><div><h1>Сәлем, Ерасыл!</h1><p>Бүгінгі күніңе қысқаша шолу.</p></div><div className="demo-date">Бейсенбі · 24 қыркүйек</div></div><div className="demo-alert"><ShieldCheck size={15} /> Демо орта: барлық мәлімет үлгі дерек, нақты оқушы ақпараты емес.</div><div className="demo-grid"><section className="demo-panel"><h2>Бүгінгі сабақтар</h2><p className="panel-caption">8А сыныбы · 4 сабақ</p>{timetable.map(([time, subject, teacher, room]) => <div className="schedule-row" key={time}><time>{time}</time><i /><span><b>{subject}</b><small>{teacher}</small></span><small>{room}-каб.</small></div>)}</section><section className="demo-panel"><h2>Жылдам өту</h2><p className="panel-caption">Керек бөлімді таңда</p><div className="quick-list">{links.slice(1, 5).map(([label, path, Icon]) => <Link className="quick-link" href={path} key={path}><Icon size={15} />{label}<ArrowRight size={13} /></Link>)}</div></section></div><div className="demo-bottom-grid"><section className="demo-panel"><h2>Алдағы тапсырмалар</h2><p className="panel-caption">Осы аптада</p><div className="assignment-row">Математика · № 6–8 <span className="pill">Жұма</span></div><div className="assignment-row">Физика · 3 есеп <span className="pill">Дүйсенбі</span></div></section><section className="demo-panel"><h2>Апталық оқу барысы</h2><p className="panel-caption">Үлгі деректер бойынша</p><div className="progress-track"><span /></div><div className="progress-caption">Орындалған тапсырмалар <b>72%</b></div><div className="progress-caption">Қатысу <b>96%</b></div></section></div><div className="role-switch"><span>Өзге демо көріністер:</span>{[["Мұғалім", "/app/teacher"], ["Ата-ана", "/app/parent"], ["Оқу ісі", "/app/deputy"], ["Директор", "/app/director"]].map(([label, path]) => <Link href={path} key={path}>{label}</Link>)}</div></>;
}

function FeaturePage({ path }: { path: string }) {
  const map = path === "map";
  const assignments = path.includes("assignments");
  const knowledge = path.includes("knowledge-base");
  const rows = map ? ["101 · Қазақ тілі", "Кітапхана", "Асхана", "Медициналық пункт"] : assignments ? ["Математика · 42-бет, № 6–8 · Жұма", "Физика · Қозғалысқа 3 есеп · Дүйсенбі"] : knowledge ? ["Мектептің ішкі тәртіп ережелері · 2026-09-01", "2026–2027 оқу жылының демо кестесі"] : ["Апталық көрсеткіш · Демо дерек", "Қатысу · 96%", "Орындалған тапсырмалар · 72%"];
  return <><div className="demo-note">Бұл бөлім демо режимде үлгі дерекпен жұмыс істейді. Supabase authentication және мектеп базасы бапталмаған.</div><div className="feature-cards">{rows.map((row) => <article className="feature-card" key={row}>{map ? <Map size={17} /> : assignments ? <ClipboardCheck size={17} /> : knowledge ? <FileText size={17} /> : <ChartNoAxesCombined size={17} />}<h3>{row.split(" · ")[0]}</h3><p>{row.split(" · ").slice(1).join(" · ") || "Демо мектептің үлгі дерегі"}</p></article>)}</div>{path === "ai/studio" && <div className="demo-panel demo-note">AI жасаған сабақ жоспары әзірге нақты провайдерге қосылмаған. Бұл бетте тек үлгі деректер көрсетіледі.</div>}</>;
}

export default async function DemoPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const path = slug.join("/");
  const page = pages[path];
  if (path && !page) notFound();
  return <main className="demo-page"><header className="demo-topbar"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={14} /></span>Mektep<span className="brand-light">AI</span></Link><div className="demo-top-actions">ДЕМО НҰСҚА <Link href="/">Сайтқа оралу <ArrowRight size={12} /></Link></div></header><div className="demo-container"><Sidebar current={path ? `/app/${path}` : "/app"} /><section className="demo-main">{page ? <><div className="demo-breadcrumb">Басты бет / {page[0]}</div><div className="demo-heading"><div><h1>{page[0]}</h1><p>{page[1]}</p></div><div className="demo-date">ДЕМО ДЕРЕК</div></div>{path === "ai/studio" ? <StudioDemo /> : path.startsWith("ai/") ? <DemoChat /> : <FeaturePage path={path} />}</> : <Dashboard />}</section></div></main>;
}