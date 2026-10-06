import type { UserRole } from "@/types/auth";
import type { AIAttachment, AIIntent } from "@/types/ai";

export type IntentClassifierInput = { message: string; role: UserRole; attachments: AIAttachment[] };
export type IntentClassifierResult = { intent: AIIntent; confidence: number };

/** Provider-neutral classifier boundary — a real LLM-based classifier can implement this
 * interface later without touching gateway/tool-selection code. */
export interface IntentClassifier {
  classify(input: IntentClassifierInput): Promise<IntentClassifierResult>;
}

type KeywordBucket = { intent: AIIntent; phrases: string[]; roleGate?: UserRole; weight?: number };

// Deterministic, multilingual (Kazakh + Russian + mixed) substring buckets. Ordered list also
// acts as the tie-break priority when two buckets score equally.
const buckets: KeywordBucket[] = [
  { intent: "SCHEDULE_QUERY", phrases: ["сабақ кестесі", "кестем", "ертең сабақ", "ертеңгі сабақ", "сабақ нешеде", "нешеде басталады", "во сколько урок", "какой урок", "расписание", "завтра урок"] },
  { intent: "HOMEWORK_QUERY", phrases: ["үй тапсырма", "тапсырма", "дайында", "домашн", "задание", "подготов"] },
  { intent: "GRADE_QUERY", phrases: ["баға", "балл көрсет", "оценк", "отметк"] },
  { intent: "ATTENDANCE_QUERY", phrases: ["қатысу", "келмед", "сабаққа келу", "посещаем", "пропуск"] },
  { intent: "PROGRESS_QUERY", phrases: ["прогресс", "үлгерім", "даму динамика", "динамика"] },
  { intent: "KNOWLEDGE_BASE_QUERY", phrases: ["ереже", "форма", "саясат", "құжат", "правил", "устав"] },
  { intent: "SCHOOL_INFORMATION", phrases: ["мектеп туралы", "мектепте", "школе", "школьн"] },
  { intent: "EVENT_QUERY", phrases: ["іс-шара", "мереке", "жиналыс", "линейка", "событие"] },
  { intent: "MAP_QUERY", phrases: ["кабинет қайда", "қайда орналасқан", "мектеп картасы", "карта школы", "где находится"] },
  { intent: "TEACHER_STUDIO", phrases: ["сабақ жоспар", "жоспар құру", "урок план"], roleGate: "TEACHER", weight: 2 },
  { intent: "AI_TUTOR", phrases: ["түсіндір", "объясни", "шығарып бер", "формула"] },
];

function normalize(text: string): string {
  return text.trim().toLocaleLowerCase("kk");
}

function scoreBucket(normalized: string, bucket: KeywordBucket, role: UserRole): number {
  if (bucket.roleGate && bucket.roleGate !== role) return 0;
  const matches = bucket.phrases.filter((phrase) => normalized.includes(phrase)).length;
  return matches * (bucket.weight ?? 1);
}

function classifyByAttachments(attachments: AIAttachment[]): AIIntent | null {
  if (attachments.some((attachment) => attachment.kind === "IMAGE")) return "VISION_ANALYSIS";
  if (attachments.some((attachment) => attachment.kind === "AUDIO")) return "VOICE_REQUEST";
  if (attachments.some((attachment) => attachment.kind === "DOCUMENT")) return "DOCUMENT_ANALYSIS";
  return null;
}

export class DemoIntentClassifier implements IntentClassifier {
  async classify({ message, role, attachments }: IntentClassifierInput): Promise<IntentClassifierResult> {
    const attachmentIntent = classifyByAttachments(attachments);
    if (attachmentIntent) return { intent: attachmentIntent, confidence: 0.9 };

    const normalized = normalize(message);
    if (normalized.length < 2) return { intent: "UNKNOWN", confidence: 0.1 };

    let best: { intent: AIIntent; score: number } = { intent: "GENERAL_QUESTION", score: 0 };
    for (const bucket of buckets) {
      const score = scoreBucket(normalized, bucket, role);
      if (score > best.score) best = { intent: bucket.intent, score };
    }

    const confidence = best.score > 0 ? Math.min(0.95, 0.55 + best.score * 0.15) : 0.4;
    return { intent: best.intent, confidence };
  }
}

const defaultClassifier: IntentClassifier = new DemoIntentClassifier();

export async function detectIntent(message: string, context: { role: UserRole; attachments?: AIAttachment[] }): Promise<IntentClassifierResult> {
  return defaultClassifier.classify({ message, role: context.role, attachments: context.attachments ?? [] });
}
