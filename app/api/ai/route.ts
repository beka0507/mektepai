import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  message: z.string().trim().min(1).max(500),
  mode: z.enum(["assistant", "studio"]).default("assistant"),
  grade: z.string().trim().max(20).optional(),
  subject: z.string().trim().max(80).optional(),
  topic: z.string().trim().max(160).optional(),
  duration: z.number().int().min(10).max(120).optional(),
});
const limits = new Map<string, { count: number; expires: number }>();
const schedule = ["08:00 — Математика, 204-кабинет", "09:00 — Физика, 108-кабинет", "10:00 — Информатика, 305-кабинет"];

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "demo";
  const now = Date.now();
  const current = limits.get(ip);
  if (current && current.expires > now && current.count >= 20) return NextResponse.json({ error: { code: "RATE_LIMITED", message: "Сұрау саны уақытша шектелді." } }, { status: 429 });
  limits.set(ip, current && current.expires > now ? { count: current.count + 1, expires: current.expires } : { count: 1, expires: now + 60_000 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: { code: "INVALID_JSON", message: "Сұрау пішімі дұрыс емес." } }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Сұрақ 1–500 таңбадан тұруы керек." } }, { status: 400 });

  if (parsed.data.mode === "studio") {
    const grade = parsed.data.grade ?? "8";
    const subject = parsed.data.subject ?? "Информатика";
    const topic = parsed.data.topic ?? "Python негіздері";
    const duration = parsed.data.duration ?? 30;
    return NextResponse.json({ answer: `${grade}-сынып · ${subject} · ${topic} · ${duration} минут\n\n1. Қызығушылықты ояту — 3 минут\n2. Мақсат пен негізгі ұғымдар — 5 минут\n3. Мұғалім мысалы — 7 минут\n4. Жұптық тәжірибелік тапсырма — ${Math.max(5, duration - 15)} минут\n5. Қалыптастырушы бағалау және кері байланыс — 5 минут\n\nТексеру сұрақтары:\n• Негізгі ұғымды өз сөзіңмен түсіндір.\n• Бір мысалды өзгертіп, нәтижесін болжа.\n\nЖарияламас бұрын мұғалім жоспарды тексеріп, сынып деңгейіне бейімдеуі керек.`, source: "AI жасаған сабақ жобасы · Мұғалім тексеруі қажет" });
  }

  const question = parsed.data.message.toLocaleLowerCase("kk");
  if (["кесте", "сабақ", "ертең"].some((word) => question.includes(word))) return NextResponse.json({ answer: `Ертеңгі сабақ кестесі:\n\n${schedule.join("\n")}\n\nБұл демо кесте.`, source: "2026–2027 оқу жылының демо кестесі · 8А сыныбы" });
  if (question.includes("үй тапсырмасы") || question.includes("тапсырма")) return NextResponse.json({ answer: "Демо тапсырмалар:\n• Математика: 42-бет, № 6–8 есеп\n• Физика: қозғалысқа арналған 3 есеп\nМерзімі: 26 қыркүйек. Бұл — үлгі дерек.", source: "8А сыныбының демо тапсырмалары" });
  if (question.includes("түсіндір") || question.includes("қозғалыс")) return NextResponse.json({ answer: "Механикалық қозғалыс — дененің басқа денелерге қатысты орнының уақыт өте өзгеруі. Жылдамдықты табу формуласы: v = s / t. Мысалы, дене 100 метрді 20 секундта жүрсе, оның жылдамдығы 5 м/с болады.", source: "AI түсіндірмесі · физика тақырыбы" });
  return NextResponse.json({ answer: "Бұл сұраққа демо мектеп деректерінен расталған жауап табылмады. Оқу тақырыбын түсіндіруге көмектесемін. Мектепке қатысты ақпаратты әкімшіліктен тексеріңіз.", source: "Расталған мектеп дерегі табылмады" });
}