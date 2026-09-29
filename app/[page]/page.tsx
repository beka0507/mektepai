import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpenCheck, FileCheck2, LockKeyhole, Map, MessageSquareText, Sparkles, UsersRound } from "lucide-react";

const publicPages: Record<string, { title: string; intro: string; points: string[] }> = {
  features: { title: "Мектепке керек құралдар, бір ортада", intro: "Күнделікті мектеп жұмысын ақпарат іздеуден бастап оқу барысын көруге дейін бір кеңістікке жинаңыз.", points: ["Сабақ кестесі, тапсырма және хабарландырулар", "Рөлге қарай ұйымдастырылған жұмыс кеңістігі", "AI көмегі және тексерілетін дереккөздер"] },
  ai: { title: "AI — мектеп ақпаратына жақын көмекші", intro: "Сұраққа мектептің қолжетімді дерегі негізінде жауап беріп, табылған ақпаратты түсінікті етеді.", points: ["Мектеп дерегіне арналған көмекші", "Оқуға арналған қадамдық түсіндіру", "Мұғалімге тексеруге болатын сабақ жобасы"] },
  "for-students": { title: "Оқушыға арналған жеке кеңістік", intro: "Кесте, үй тапсырмасы және оқу барысы — күнделікті қажет ақпарат бір жерде.", points: ["Бүгінгі сабақтар мен алдағы тапсырмалар", "Оқу тақырыбына AI түсіндірмесі", "Прогресс пен мектеп картасына өту"] },
  "for-teachers": { title: "Мұғалім жұмысына арналған орта", intro: "Сынып материалдарын реттеп, сабақ жобасын дайындауға көмек алыңыз.", points: ["Сабақ жоспарының бастапқы жобасы", "Сынып пен тапсырмаларға арналған құрылым", "Жарияламас бұрын мұғалім тексеруі"] },
  "for-parents": { title: "Ата-анаға түсінікті оқу шолуы", intro: "Баланың кестесі мен мектеп жаңалықтарын бір жерден қарауға арналған кеңістік.", points: ["Кесте мен оқу туралы хабарламалар", "Ата-ана мен оқушы деректерін бөлек сақтау қағидасы", "Production нұсқада мақұлданған байланыс қажет"] },
  "for-administration": { title: "Мектептің жұмысын бір жерден шолу", intro: "Мектеп құрылымы мен ақпаратын жинақтауға арналған әкімшілік кеңістік.", points: ["Мектеп құжаттарының тізілімі", "Операциялық көрсеткіштерге арналған негіз", "Рөл мен ұйым шегіндегі қолжетімділік архитектурасы"] },
  security: { title: "Қауіпсіздік рұқсаттан басталады", intro: "MektepAI өндірісте деректерді рөл мен мектеп шегінде қорғауға арналған архитектурамен дайындалуы керек.", points: ["Сервер жағындағы рөлді тексеру және дерекқор RLS", "Мектепке қатысты жауапқа permission-aware retrieval", "Бұл preview нақты school data немесе аккаунт сақтамайды"] },
  "how-it-works": { title: "Сұрақтан дереккөзге дейін", intro: "AI алдымен сұрақтың мақсатын түсініп, оған жауап беруге рұқсаты бар ақпаратты іздейді.", points: ["Сұрақ рөл мен контекстке сай тексеріледі", "Мектеп дерегі немесе білім материалы ізделеді", "Жауап табылмаса, жүйе оны ашық айтады"] },
  faq: { title: "Жиі қойылатын сұрақтар", intro: "Платформа туралы қысқаша әрі ашық жауаптар.", points: ["Бұл — demo preview; аккаунт пен мектеп базасы қосылмаған", "AI preview тек үлгі кесте мен оқу мысалдарын біледі", "Нақты іске қосу үшін Supabase және AI провайдері қажет"] },
};

const icons = [MessageSquareText, BookOpenCheck, UsersRound, Map, FileCheck2, LockKeyhole];

export function generateStaticParams() { return Object.keys(publicPages).map((page) => ({ page })); }
export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  return { title: publicPages[page]?.title ?? "Ақпарат" };
}

export default async function PublicInfoPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const content = publicPages[page];
  if (!content) notFound();
  return <main className="info-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark"><Sparkles size={16} /></span>Mektep<span className="brand-light">AI</span></Link><Link className="text-action" href="/">Басты бетке <ArrowLeft size={15} /></Link></header><section className="info-hero section-wrap"><span className="eyebrow">MEKTEPAI · {page.toUpperCase().replaceAll("-", " ")}</span><h1>{content.title}</h1><p>{content.intro}</p><Link className="button button-blue" href="/app">Демо ортаны көру <ArrowRight size={15} /></Link><div className="info-points">{content.points.map((point, index) => { const Icon = icons[index % icons.length]; return <article key={point}><span><Icon size={18} /></span><p>{point}</p></article>; })}</div></section><footer className="site-footer"><Link className="brand" href="/">Mektep<span className="brand-light">AI</span></Link><span>Preview · нақты мектеп дерегі қосылмаған</span><Link href="/login">Кіру</Link></footer></main>;
}