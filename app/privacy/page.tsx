import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Құпиялық саясаты / Privacy Policy — MektepAI" };
const sections = [
  [
    "Қолданылу аясы / Scope",
    "MektepAI — мектепке арналған цифрлық білім беру жобасы, қазіргі кезде пилоттық режимде. Бұл саясат сайт пен Google арқылы авторизацияға қатысты. / MektepAI is a pilot digital education project. This notice covers the website and Google sign-in."
  ],
  [
    "Өңделетін деректер / Data",
    "Google арқылы кіргенде авторизация үшін негізгі профиль деректері (аты, электрондық пошта, Google аккаунтының идентификаторы) алынады. Жүйе мектептегі рөлді, профиль мәліметтерін және пайдаланушы енгізген оқу деректерін де сақтай алады. / Google sign-in uses basic profile and identity information, including name, email and account identifier. The service may also store school roles, profile information and educational content submitted by users."
  ],
  [
    "Мақсаты / Purpose",
    "Деректер аккаунт құру, авторизация, рөлдік қолжетімділік, оқу қызметтерін көрсету және ақауларды анықтау үшін пайдаланылады. Google арқылы кіру Gmail хаттарын, Drive файлдарын немесе контактілерді оқу үшін арналмаған. / Information is used for account management, authentication, role-based access, educational features and troubleshooting. Google sign-in is not intended to access Gmail messages, Drive files or contacts."
  ],
  [
    "Қызмет жеткізушілері / Providers",
    "Авторизация үшін Google және Supabase, деректерді сақтау үшін Supabase, сайтты орналастыру үшін Vercel қолданылады. Сессияны сақтау үшін cookies қолданылуы мүмкін. / Google and Supabase provide authentication; Supabase stores application data and Vercel hosts the website. Cookies may be used to maintain sessions."
  ],
  [
    "Деректерді басқару / Your choices",
    "Деректерді көру, түзету немесе аккаунтты жою туралы сұранысты төмендегі байланыс адресіне жіберіңіз. Google аккаунтының рұқсатын Google Account баптауларынан қайтарып алуға болады. / Contact the address below to request access, correction or deletion. Google account access can be revoked in Google Account settings."
  ],
  [
    "Пилоттық кезең / Pilot",
    "Мектеп ресми рұқсат беріп, қауіпсіздік пен деректерді сақтау тәртібі бекітілгенге дейін нақты балалардың деректерін енгізбеңіз. / Do not enter real children's records until the school has authorized use and approved security and data-handling arrangements."
  ]
];
export default function PrivacyPage() {
  return <main style={{maxWidth:780,margin:"0 auto",padding:"40px 20px",lineHeight:1.7}}>
    <Link href="/">← MektepAI</Link>
    <h1>Құпиялық саясаты / Privacy Policy</h1>
    <p>1 желтоқсан 2026 / 1 December 2026</p>
    {sections.map(([title,body])=><section key={title} style={{marginTop:24}}><h2>{title}</h2><p>{body}</p></section>)}
    <h2>Байланыс / Contact</h2><p><a href="mailto:mov1607182@gmail.com">mov1607182@gmail.com</a></p>
    <Link href="/terms">Пайдалану шарттары / Terms of service</Link>
  </main>;
}
