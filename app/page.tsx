import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarDays, FileCheck2, GraduationCap, LockKeyhole, MessageSquareText, Sparkles, UsersRound } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { DEFAULT_SCHOOL_NAME } from "@/config/school";

const features = [
  [MessageSquareText, "Мектепке арналған AI көмекші", "Кесте, ереже мен хабарландыруды сұраңыз. Жауап расталған мектеп дереккөзіне сүйенеді.", "/app/ai/assistant"],
  [BookOpenCheck, "Әр оқушыға жеке қолдау", "Күрделі тақырыпты қадамдап түсіндіріп, тәжірибелік жаттығумен бекітіңіз.", "/app/ai/tutor"],
  [FileCheck2, "Мұғалімге көбірек уақыт", "Сабақ жоспарын жасап, сараланған тапсырмаларды сыныпқа тікелей тағайындаңыз.", "/app/ai/studio"],
] as const;

const roles = [
  ["Оқушы", "Кесте, тапсырмалар, бағалар, қатысу және жеке AI Tutor.", GraduationCap, "/app"],
  ["Мұғалім", "Сыныптар, сабақтар, тапсырма беру, бағалау журналы және Studio.", BookOpenCheck, "/app/teacher"],
  ["Ата-ана", "Баланың оқу барысы, бағалары, қатысуы және мектеп хабарламалары.", UsersRound, "/app/parent"],
  ["Әкімшілік", "Оқу үдерісі, кесте, мұғалімдер жүктемесі және қауіпсіздік мониторингі.", FileCheck2, "/app/director"],
] as const;

const faqs = [
  ["MektepAI деген не?", "Мектептің оқу, басқару және коммуникациялық үдерістерін бір жүйеге біріктіретін ресми цифрлық білім беру платформасы."],
  ["AI мектеп дерегін қайдан алады?", "Рұқсаты бар сабақ кестесінен, электронды журналдан, бекітілген оқу жоспарларынан және мектептің білім қорынан алады."],
  ["AI дерек таппаса не істейді?", "Ешқашан ойдан шығармайды. Расталған жауап табылмағанын ашық айтып, ақпаратты сынып жетекшісінен немесе әкімшіліктен нақтылауды ұсынады."],
] as const;

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark"><Sparkles size={16} /></span>
          Mektep<span className="brand-light">AI</span>
        </Link>
        <nav className="desktop-nav">
          <a href="#features">Мүмкіндіктер</a>
          <a href="#roles">Кімдерге</a>
          <a href="#how">Қағидасы</a>
          <a href="#faq">Сұрақтар</a>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <Link className="login-link" href="/login">Кіру</Link>
          <Link className="button button-dark button-small" href="/login">
            Жүйені ашу <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> MEKTEPAI · YOUR SCHOOL. ONE INTELLIGENT SYSTEM.</div>
          <h1>Мектептің<br /><span>интеллектуалды</span><br />цифрлық ортасы.</h1>
          <p className="hero-lede">
            Оқу процесі, басқару, қауіпсіздік, білім қоры және AI көмекшісі — бір жүйеде. Оқушы, мұғалім, ата-ана мен әкімшілікке арналған ресми платформа.
          </p>
          <div className="hero-actions">
            <Link className="button button-blue" href="/login">
              Платформаға кіру <ArrowRight size={16} />
            </Link>
            <a className="text-action" href="#how">
              Қалай жұмыс істейді <ArrowRight size={15} />
            </a>
          </div>
          <div className="hero-proof">
            <span className="avatar-stack"><i>О</i><i>М</i><i>А</i></span>
            Мектеп қауымдастығының бірыңғай цифрлық экожүйесі
          </div>
        </div>

        <div className="hero-visual">
          <div className="chat-window">
            <div className="chat-topbar">
              <span className="mini-spark"><Sparkles size={13} /></span>
              <span>
                <b>Мектеп көмекшісі</b>
                <small>{DEFAULT_SCHOOL_NAME} · Онлайн</small>
              </span>
              <span className="dots">•••</span>
            </div>
            <div className="chat-date">БҮГІН, 24 ҚЫРКҮЙЕК</div>
            <div className="message message-user">Ертең менде қандай сабақ бар?</div>
            <div className="assistant-message">
              <span className="assistant-avatar"><Sparkles size={13} /></span>
              <div>
                <b>Ертеңгі сабақтарың</b>
                <p>
                  08:00 <strong>Математика</strong> (204-кабинет)<br />
                  09:00 <strong>Физика</strong> (108-кабинет)<br />
                  10:00 <strong>Информатика</strong> (305-кабинет)
                </p>
                <span className="source-chip"><FileCheck2 size={11} /> 8А сыныбының ресми кестесі</span>
              </div>
            </div>
            <div className="chat-composer">Сұрағыңды жаз... <span>↗</span></div>
            <div className="chat-footnote"><LockKeyhole size={10} /> Жауап расталған мектеп дерегіне негізделген</div>
          </div>
          <div className="floating-note note-schedule">
            <CalendarDays size={16} />
            <span><b>Бүгінгі кесте</b><small>4 сабақ · келесісі 09:00</small></span>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <span>БІР ТҰТАСТЫҚ <i /> Оқу мен мектеп ақпараты</span>
        <span>РАСТАЛҒАН ДЕРЕК <i /> Дереккөзбен бірге</span>
        <span>РӨЛДІК ҚАУІПСІЗДІК <i /> Әр рөлге лайық шекара</span>
      </section>

      <section className="section-wrap capabilities-section" id="features">
        <div className="section-heading">
          <div>
            <div className="eyebrow">МЕКТЕП ҮШІН ЖАСАЛҒАН</div>
            <h2>Күрделі үдеріс.<br /><span>Түсінікті орта.</span></h2>
          </div>
          <p>Мектептің күнделікті ақпаратын жинақтап, пайдалы әрекетке айналдырады.</p>
        </div>
        <div className="capability-grid">
          {features.map(([Icon, title, text, href], index) => (
            <article className="capability-card" key={title}>
              <div className="capability-top">
                <span className="capability-icon"><Icon size={18} /></span>
                <span>0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              <Link href={href}>Толығырақ <ArrowRight size={14} /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="workflow-band" id="how">
        <div className="section-wrap workflow-content">
          <div>
            <div className="eyebrow eyebrow-light">ЖҰМЫС ҚАҒИДАСЫ</div>
            <h2>Сұрақтан нақты нәтижеге.</h2>
            <p>Жүйе сұрағыңызды түсініп, рұқсатыңызға сай мектеп деректері мен білім қорынан жауап береді.</p>
            <Link className="button button-lime" href="/login">
              Жүйеге қосылу <ArrowRight size={15} />
            </Link>
          </div>
          <div className="workflow-steps">
            <p>
              <b>01 · Сұрақ қой немесе міндетті таңда</b>
              <small>Қазақша, орысша немесе аралас табиғи тілде</small>
            </p>
            <p>
              <b>02 · Деректер мен рұқсат тексеріледі</b>
              <small>Серверлік RBAC және рұқсат етілген ақпараттан іздеу</small>
            </p>
            <p>
              <b>03 · Расталған дереккөзді көр</b>
              <small>Ресми мектеп құжаттары мен электронды журналға сілтеме</small>
            </p>
          </div>
        </div>
      </section>

      <section className="section-wrap audience-section" id="roles">
        <div className="section-heading">
          <div>
            <div className="eyebrow">БАРЛЫҚ РӨЛДЕР БІР ЖҮЙЕДЕ</div>
            <h2>Әр рөлге — өз кеңістігі.</h2>
          </div>
          <p>Бір экожүйе, бірақ әркімге міндетіне сай құрал мен қатаң оқшауланған деректер.</p>
        </div>
        <div className="audience-grid">
          {roles.map(([title, text, Icon, href]) => (
            <Link className="audience-item" key={title} href={href}>
              <Icon size={20} />
              <span>
                <b>{title}</b>
                <small>{text}</small>
              </span>
              <ArrowRight size={15} />
            </Link>
          ))}
        </div>
      </section>

      <section className="safety-band">
        <div className="section-wrap safety-content">
          <LockKeyhole size={25} />
          <div>
            <div className="eyebrow">ҚҰПИЯЛЫҚ БАСЫМДЫҚТА</div>
            <h2>AI да рұқсат шегінен аспайды.</h2>
            <p>
              Әрбір сұрау сервер жағында қатаң RLS саясатымен тексеріледі. Оқушының жеке мәліметтері мен AI сұхбаттары өзгелерге ешқашан ашылмайды.
            </p>
          </div>
          <Link className="text-action" href="/security">
            Қауіпсіздік қағидалары <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="section-wrap faq-section" id="faq">
        <div>
          <div className="eyebrow">ЖИІ ҚОЙЫЛАТЫН СҰРАҚТАР</div>
          <h2>Білген жөн.</h2>
        </div>
        <div>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}<span>+</span></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="closing-cta">
        <Sparkles size={22} />
        <p>Мектеп өмірін жаңа цифрлық деңгейге көтеріңіз.</p>
        <h2>MektepAI — мектептің бірыңғай<br />интеллектуалды ортасы.</h2>
        <Link className="button button-dark" href="/login">
          Жүйеге кіру <ArrowRight size={15} />
        </Link>
      </section>

      <footer className="site-footer">
        <Link className="brand" href="/">
          Mektep<span className="brand-light">AI</span>
        </Link>
        <span>Мектептің интеллектуалды цифрлық ортасы</span>
        <Link href="/login">Кіру</Link>
        <span>© 2026 MektepAI</span>
      </footer>
    </main>
  );
}

