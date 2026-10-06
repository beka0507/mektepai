import { getAIConfig } from "@/config/ai";
import type { AIContext, AIIntent } from "@/types/ai";

export type GenerateInput = { context: AIContext; intent: AIIntent; message: string; metadata: Record<string, string | number | boolean | undefined> };
export type GenerateOutput = { text: string; confidence: number };

/** Provider-neutral model boundary. Business logic (gateway/tools/safety) never talks to a
 * specific vendor SDK directly — only through this interface. */
export interface AIModelProvider {
  generate(input: GenerateInput): Promise<GenerateOutput>;
  stream(input: GenerateInput): AsyncIterable<string>;
  classify(text: string): Promise<{ label: string; confidence: number }>;
  embed(text: string): Promise<number[] | null>;
}

const lessonPlanTemplate = (grade: string, subject: string, topic: string, duration: number) =>
  `${grade}-сынып · ${subject} · ${topic} · ${duration} минут\n\n1. Қызығушылықты ояту — 3 минут\n2. Мақсат пен негізгі ұғымдар — 5 минут\n3. Мұғалім мысалы — 7 минут\n4. Жұптық тәжірибелік тапсырма — ${Math.max(5, duration - 15)} минут\n5. Қалыптастырушы бағалау және кері байланыс — 5 минут\n\nТексеру сұрақтары:\n• Негізгі ұғымды өз сөзіңмен түсіндір.\n• Бір мысалды өзгертіп, нәтижесін болжа.\n\nЖарияламас бұрын мұғалім жоспарды тексеріп, сынып деңгейіне бейімдеуі керек.`;

const notAvailableYet = "Бұл функция әзірге дайын емес. Жақын арада қолжетімді болады.";

/** Deterministic, fully-offline provider. Never claims an external model was called — every
 * response is generated from verified tool/knowledge data or a clearly-labelled explanation. */
export class DeterministicModelProvider implements AIModelProvider {
  async generate({ context, intent, message, metadata }: GenerateInput): Promise<GenerateOutput> {
    const summary = String(context.academic.toolSummary ?? "").trim();

    switch (intent) {
      case "SCHEDULE_QUERY":
        return summary
          ? { text: `Ертеңгі сабақ кестесі:\n\n${summary}`, confidence: 0.95 }
          : { text: "Сабақ кестесі табылмады. Кестені мектеп жүйесінен тексеріңіз.", confidence: 0.4 };
      case "GRADE_QUERY":
        return summary
          ? { text: `Бағаларыңыз:\n\n${summary}`, confidence: 0.95 }
          : { text: "Баға жазбалары табылмады.", confidence: 0.4 };
      case "HOMEWORK_QUERY":
        return summary
          ? { text: `Ағымдағы оқу тапсырмалары:\n\n${summary}`, confidence: 0.95 }
          : { text: "Үй тапсырмалары табылмады.", confidence: 0.4 };
      case "ATTENDANCE_QUERY":
        return summary
          ? { text: `Қатысу жазбалары:\n\n${summary}`, confidence: 0.95 }
          : { text: "Қатысу жазбалары табылмады.", confidence: 0.4 };
      case "PROGRESS_QUERY":
        return summary
          ? { text: `Прогресс көрсеткіштері:\n\n${summary}`, confidence: 0.95 }
          : { text: "Прогресс деректері табылмады.", confidence: 0.4 };
      case "EVENT_QUERY":
        return summary
          ? { text: `Жоспарланған іс-шаралар:\n\n${summary}`, confidence: 0.85 }
          : { text: "Жоспарланған іс-шара табылмады.", confidence: 0.4 };
      case "MAP_QUERY":
        return summary
          ? { text: `Мектеп картасы бойынша орындар:\n\n${summary}`, confidence: 0.85 }
          : { text: "Мектеп картасы деректері табылмады.", confidence: 0.4 };
      case "KNOWLEDGE_BASE_QUERY":
      case "SCHOOL_INFORMATION":
        return context.knowledge.hasVerifiedSources
          ? { text: `Мектеп дерегі бойынша жауап:\n\n${context.knowledge.context}`, confidence: 0.85 }
          : { text: "Бұл ақпарат мектептің расталған деректерінен табылмады. Нақты ақпаратты мектеп әкімшілігінен немесе сынып жетекшіңізден нақтылаңыз.", confidence: 0.3 };
      case "TEACHER_STUDIO": {
        const grade = String(metadata.grade ?? "8");
        const subject = String(metadata.subject ?? "Информатика");
        const topic = String(metadata.topic ?? "Python негіздері");
        const duration = Number(metadata.duration ?? 30);
        return { text: lessonPlanTemplate(grade, subject, topic, duration), confidence: 0.8 };
      }
      case "DOCUMENT_ANALYSIS":
      case "VISION_ANALYSIS":
      case "VOICE_REQUEST":
        return { text: notAvailableYet, confidence: 0.2 };
      case "AI_TUTOR":
      case "GENERAL_QUESTION": {
        const normalized = message.toLocaleLowerCase("kk");
        if (normalized.includes("қозғалыс")) {
          return {
            text: "Механикалық қозғалыс — дененің басқа денелерге қатысты орнының уақыт өте өзгеруі. Жылдамдықты табу формуласы: v = s / t. Мысалы, дене 100 метрді 20 секундта жүрсе, оның жылдамдығы 5 м/с болады.",
            confidence: 0.75,
          };
        }
        return {
          text: "Бұл тақырып бойынша қысқаша түсіндірме: ұғымды бөліктерге бөліп, әр бөлікті мысалмен көрсеткен тиімді. Нақты тақырыпты немесе есепті жазсаңыз, қадаммен түсіндіремін.",
          confidence: 0.5,
        };
      }
      case "UNKNOWN":
      default:
        return { text: "Сұрағыңызды нақтырақ жазып көріңіз — мысалы, сабақ кестесі, үй тапсырмасы немесе баға туралы сұрай аласыз.", confidence: 0.3 };
    }
  }

  async *stream(input: GenerateInput): AsyncIterable<string> {
    const { text } = await this.generate(input);
    const words = text.split(" ");
    for (const word of words) yield `${word} `;
  }

  async classify(text: string): Promise<{ label: string; confidence: number }> {
    return { label: text.trim().length ? "text" : "empty", confidence: 1 };
  }

  async embed(): Promise<number[] | null> {
    return null;
  }
}

/** Real provider skeleton for an OpenAI-compatible Chat Completions API. Only used when
 * AI_PROVIDER + AI_API_KEY are configured; untested in this environment (no credentials). */
export class OpenAICompatibleProvider implements AIModelProvider {
  constructor(private readonly apiKey: string, private readonly baseUrl: string, private readonly model: string) {}

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: input.context.contextText },
          { role: "user", content: input.message },
        ],
      }),
    });
    if (!response.ok) throw new Error("AI_PROVIDER_ERROR");
    const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    return { text: data.choices?.[0]?.message?.content ?? "", confidence: 0.6 };
  }

  async *stream(input: GenerateInput): AsyncIterable<string> {
    const { text } = await this.generate(input);
    yield text;
  }

  async classify(text: string): Promise<{ label: string; confidence: number }> {
    return { label: text.trim().length ? "text" : "empty", confidence: 0.5 };
  }

  async embed(): Promise<number[] | null> {
    return null;
  }
}

export const DemoModelProvider = DeterministicModelProvider;

export function getModelProvider(): AIModelProvider {
  const config = getAIConfig();
  if (config.provider === "openai_compatible" && config.apiKey) {
    return new OpenAICompatibleProvider(config.apiKey, config.baseUrl ?? "https://api.openai.com/v1", config.model ?? "gpt-4o-mini");
  }
  return new DeterministicModelProvider();
}
