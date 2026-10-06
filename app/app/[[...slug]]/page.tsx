import { notFound, redirect } from "next/navigation";
import { ChartNoAxesCombined, ClipboardCheck, FileText, Map } from "lucide-react";
import { getAuthState } from "@/lib/auth/server";

const pages: Record<string, [string, string]> = {
  map: ["Мектеп картасы", "Кабинеттер мен қабаттар жоспары."],
  notifications: ["Хабарламалар", "Мектептің ресми хабарландырулары."],
  teacher: ["Мұғалім кеңістігі", "Сабақтар, сынып жұмысы және оқу құралдары."],
  parent: ["Ата-ана кеңістігі", "Балаңыздың оқу үлгерімі мен қатысу шолуы."],
  deputy: ["Оқу ісі кеңістігі", "Мектептің академиялық мониторингі."],
  director: ["Мектеп басқаруы", "Мектеп құрылымы мен басқару панелі."],
  "director/knowledge-base": ["Мектеп құжаттары", "Мектептің ресми білім қоры."],
  "director/analytics": ["Мектеп аналитикасы", "Қатысу мен оқу сапасының көрсеткіштері."],
  settings: ["Баптаулар", "Тіл, көрініс және хабарландыру баптаулары."],
};

function FeaturePage({ path }: { path: string }) {
  const map = path === "map";
  const assignments = path.includes("assignments");
  const knowledge = path.includes("knowledge-base");
  const rows = map
    ? ["101 · Қазақ тілі кабинеті", "Кітапхана · 1-қабат", "Асхана · 1-қабат", "Медициналық пункт · 1-қабат"]
    : assignments
    ? ["Математика · 42-бет, № 6–8", "Физика · Қозғалысқа 3 есеп"]
    : knowledge
    ? ["Мектептің ішкі тәртіп ережелері", "2026–2027 оқу жылының сабақ кестесі"]
    : ["Апталық академиялық көрсеткіш", "Қатысу · 96%", "Орындалған тапсырмалар · 72%"];

  return (
    <>
      <div className="feature-cards">
        {rows.map((row) => (
          <article className="feature-card" key={row}>
            {map ? (
              <Map size={17} />
            ) : assignments ? (
              <ClipboardCheck size={17} />
            ) : knowledge ? (
              <FileText size={17} />
            ) : (
              <ChartNoAxesCombined size={17} />
            )}
            <h3>{row.split(" · ")[0]}</h3>
            <p>{row.split(" · ").slice(1).join(" · ") || "Мектептің ресми дерегі"}</p>
          </article>
        ))}
      </div>
    </>
  );
}

export default async function CatchAllAppPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const path = slug.join("/");
  if (!path) {
    const auth = await getAuthState();
    if (auth.profile?.role === "TEACHER") redirect("/app/teacher");
    if (auth.profile?.role === "PARENT") redirect("/app/parent");
    if (auth.profile?.role === "DIRECTOR") redirect("/app/director");
    if (auth.profile?.role === "DEPUTY") redirect("/app/deputy");
    redirect("/app/student");
  }

  const page = pages[path];
  if (!page) notFound();

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / {page[0]}</div>
      <div className="demo-heading">
        <div>
          <h1>{page[0]}</h1>
          <p>{page[1]}</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <FeaturePage path={path} />
    </>
  );
}
