import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Пайдалану шарттары / Terms of Service — MektepAI" };
const sections = [
  [
    "Қызмет / Service",
    "MektepAI — білім беру ортасының пилоттық нұсқасы. Қызметтің жекелеген функциялары сынақ режимінде болуы мүмкін. / MektepAI is a pilot education platform; some features may still be experimental."
  ],
  [
    "Аккаунт / Account",
    "Өз аккаунтыңызды ғана пайдаланыңыз. Құпиясөзді басқа адамға бермеңіз. Мектептегі рөл мен деректерге рұқсатты уәкілетті әкімші белгілейді. / Use only your own account, keep credentials confidential, and obtain school roles and permissions from an authorized administrator."
  ],
  [
    "Рұқсат етілген пайдалану / Acceptable use",
    "Басқа пайдаланушының аккаунтына немесе рұқсат етілмеген деректерге кіруге, жалған ақпарат таратуға және жүйенің жұмысына кедергі жасауға болмайды. / Do not access other accounts or unauthorized data, distribute false information or disrupt the service."
  ],
  [
    "Оқу деректері / School records",
    "Ресми мектеп деректері мен кәмелетке толмағандардың жеке мәліметтерін тиісті рұқсатсыз енгізуге болмайды. Пилотта ойдан шығарылған оқу деректерін пайдаланыңыз. / Do not submit official school records or children's personal information without appropriate authorization; use fictional school data during the pilot."
  ],
  [
    "AI және қолжетімділік / AI and availability",
    "AI жауаптарында қате болуы мүмкін. Маңызды ақпаратты мұғаліммен немесе ресми дереккөзбен тексеріңіз. Үздіксіз жұмысқа кепілдік берілмейді. / AI outputs may contain errors. Verify important information with a teacher or official source. Continuous availability is not guaranteed."
  ]
];
export default function TermsPage() {
  return <main style={{maxWidth:780,margin:"0 auto",padding:"40px 20px",lineHeight:1.7}}>
    <Link href="/">← MektepAI</Link>
    <h1>Пайдалану шарттары / Terms of Service</h1>
    <p>1 желтоқсан 2026 / 1 December 2026</p>
    {sections.map(([title,body])=><section key={title} style={{marginTop:24}}><h2>{title}</h2><p>{body}</p></section>)}
    <h2>Байланыс / Contact</h2><p><a href="mailto:mov1607182@gmail.com">mov1607182@gmail.com</a></p>
    <Link href="/privacy">Құпиялық саясаты / Privacy Policy</Link>
  </main>;
}
