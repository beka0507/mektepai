import type { AIErrorCode } from "@/types/ai";

const messages: Record<AIErrorCode, string> = {
  AI_UNAUTHORIZED: "Бұл функцияны пайдалану үшін жүйеге кіріңіз.",
  AI_FORBIDDEN: "Бұл әрекетке рұқсатыңыз жоқ.",
  AI_INVALID_REQUEST: "Сұрау пішімі дұрыс емес. Сұрағыңызды өзгертіп көріңіз.",
  AI_PROVIDER_ERROR: "AI қызметінде уақытша ақау бар. Кейінірек қайталап көріңіз.",
  AI_TIMEOUT: "Жауап күту уақыты аяқталды. Қайта көріңіз.",
  AI_RATE_LIMITED: "Сұрау саны уақытша шектелді. Бір минуттан кейін қайталаңыз.",
  AI_NO_VERIFIED_SOURCE: "Бұл сұраққа расталған мектеп дерегі табылмады.",
  AI_SAFETY_BLOCK: "Бұл сұраққа қауіпсіздік себебінен жауап бере алмаймын.",
  AI_INTERNAL_ERROR: "Ішкі қате пайда болды. Кейінірек қайталап көріңіз.",
};

const statusByCode: Record<AIErrorCode, number> = {
  AI_UNAUTHORIZED: 401,
  AI_FORBIDDEN: 403,
  AI_INVALID_REQUEST: 400,
  AI_PROVIDER_ERROR: 502,
  AI_TIMEOUT: 504,
  AI_RATE_LIMITED: 429,
  AI_NO_VERIFIED_SOURCE: 200,
  AI_SAFETY_BLOCK: 200,
  AI_INTERNAL_ERROR: 500,
};

export class AIError extends Error {
  readonly code: AIErrorCode;

  constructor(code: AIErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.code = code;
    this.name = "AIError";
  }
}

export function aiErrorMessage(code: AIErrorCode): string {
  return messages[code];
}

export function aiErrorStatus(code: AIErrorCode): number {
  return statusByCode[code];
}

export function toAIError(error: unknown): AIError {
  if (error instanceof AIError) return error;
  if (error instanceof Error) {
    if (error.message === "UNAUTHENTICATED") return new AIError("AI_UNAUTHORIZED");
    if (error.message.startsWith("FORBIDDEN")) return new AIError("AI_FORBIDDEN");
  }
  return new AIError("AI_INTERNAL_ERROR");
}
