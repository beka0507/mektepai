import { permissions as permissionTable } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { AIContext, AIIntent, AIMessageSummary, AIRequest, AIToneStyle } from "@/types/ai";

const MAX_CONTEXT_CHARS = 6000;
const MAX_RECENT_MESSAGES = 6;

function rolePermissions(role: UserRole): string[] {
  return Object.entries(permissionTable)
    .filter(([, roles]) => (roles as readonly UserRole[]).includes(role))
    .map(([key]) => key);
}

function resolveTone(role: UserRole, intent: AIIntent, message: string): AIToneStyle {
  if (intent === "AI_TUTOR") return "academic";
  if (/[!]{2,}|көмектесіңізші|түсінбедім|қорқам|переживаю/iu.test(message)) return "empathetic";
  if (role === "STUDENT") return "friendly";
  if (role === "PARENT") return "empathetic";
  if (role === "TEACHER" || role === "DEPUTY" || role === "DIRECTOR") return "formal";
  return "concise";
}

function trimToBudget(text: string, maxChars: number): string {
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}…`;
}

export type BuildAIContextInput = {
  request: AIRequest;
  profile: { firstName: string; lastName: string; role: UserRole };
  intent: AIIntent;
  recentMessages: AIMessageSummary[];
  toolNames: string[];
  toolSummary: string;
  knowledge: { hasVerifiedSources: boolean; context: string };
};

/** Assembles the minimal, budgeted prompt context: system + user + role + permissions +
 * conversation + school data + knowledge base + current request. Never includes another
 * user's private data — callers must only pass already permission-filtered tool results. */
export function buildAIContext(input: BuildAIContextInput): AIContext {
  const { request, profile, intent, recentMessages, toolNames, toolSummary, knowledge } = input;
  const permissions = rolePermissions(profile.role);
  const tone = resolveTone(profile.role, intent, request.message);
  const recent = recentMessages.slice(-MAX_RECENT_MESSAGES);

  const sections = [
    `SYSTEM: Сен MektepAI мектеп көмекшісісің. Тек расталған мектеп дерегін немесе жалпы білім беру түсіндірмесін бер. Расталмаған мектепке қатысты ақпаратты ойдан шығарма.`,
    `USER: ${profile.firstName} ${profile.lastName} · ROLE: ${profile.role} · TONE: ${tone}`,
    recent.length ? `CONVERSATION:\n${recent.map((entry) => `${entry.role === "user" ? "User" : "Assistant"}: ${entry.content}`).join("\n")}` : null,
    toolNames.length ? `SCHOOL DATA (${toolNames.join(", ")}):\n${toolSummary}` : null,
    knowledge.context ? `KNOWLEDGE BASE:\n${knowledge.context}` : null,
    `CURRENT REQUEST: ${request.message}`,
  ].filter((section): section is string => Boolean(section));

  return {
    user: { userId: request.userId, firstName: profile.firstName, lastName: profile.lastName, role: profile.role },
    school: { schoolId: request.schoolId },
    role: profile.role,
    permissions,
    conversation: { id: request.conversationId, recentMessages: recent },
    academic: { toolNames, toolSummary },
    knowledge,
    tools: toolNames,
    tone,
    contextText: trimToBudget(sections.join("\n\n"), MAX_CONTEXT_CHARS),
  };
}
