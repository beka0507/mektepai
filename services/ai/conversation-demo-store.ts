import type { AIIntent } from "@/types/ai";

export type DemoAIMessage = {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  intent: AIIntent | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type DemoAIConversation = {
  id: string;
  schoolId: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

type DemoAIState = { conversations: DemoAIConversation[]; messages: DemoAIMessage[] };

// Next.js dev (Turbopack) can instantiate this module separately per Route Handler / Server
// Component; store on globalThis so all instances share the same in-memory conversations
// (same fix applied to the Knowledge Base demo store).
const globalKey = Symbol.for("mektepai.aiConversationDemoState");
const globalStore = globalThis as unknown as Record<symbol, DemoAIState | undefined>;
const state = globalStore[globalKey] ?? (globalStore[globalKey] = { conversations: [], messages: [] });

export function listDemoConversations(schoolId: string, userId: string): DemoAIConversation[] {
  return state.conversations
    .filter((conversation) => conversation.schoolId === schoolId && conversation.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getDemoConversation(schoolId: string, userId: string, id: string): DemoAIConversation | null {
  return state.conversations.find((conversation) => conversation.id === id && conversation.schoolId === schoolId && conversation.userId === userId) ?? null;
}

export function createDemoConversation(conversation: DemoAIConversation): void {
  state.conversations.unshift(conversation);
}

export function updateDemoConversation(id: string, patch: Partial<DemoAIConversation>): void {
  state.conversations = state.conversations.map((conversation) => (conversation.id === id ? { ...conversation, ...patch } : conversation));
}

export function deleteDemoConversation(schoolId: string, userId: string, id: string): boolean {
  const existed = state.conversations.some((conversation) => conversation.id === id && conversation.schoolId === schoolId && conversation.userId === userId);
  state.conversations = state.conversations.filter((conversation) => conversation.id !== id);
  state.messages = state.messages.filter((message) => message.conversationId !== id);
  return existed;
}

export function listDemoMessages(conversationId: string): DemoAIMessage[] {
  return state.messages.filter((message) => message.conversationId === conversationId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function appendDemoMessage(message: DemoAIMessage): void {
  state.messages.push(message);
}
