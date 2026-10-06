import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertActor, type Actor } from "@/lib/auth/actor";
import type { AIConversationSummary, AIIntent, AIMessageSummary } from "@/types/ai";
import {
  appendDemoMessage,
  createDemoConversation,
  deleteDemoConversation,
  getDemoConversation,
  listDemoConversations,
  listDemoMessages,
  updateDemoConversation,
  type DemoAIConversation,
} from "@/services/ai/conversation-demo-store";

function toSummary(conversation: DemoAIConversation): AIConversationSummary {
  return { id: conversation.id, title: conversation.title, updatedAt: conversation.updatedAt };
}

function autoTitle(message: string): string {
  const trimmed = message.trim();
  return trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed || "Жаңа әңгіме";
}

export async function listConversations(actor: Actor): Promise<{ source: "demo" | "supabase"; conversations: AIConversationSummary[] }> {
  const source = await assertActor(actor);
  if (source === "demo") return { source, conversations: listDemoConversations(actor.schoolId, actor.userId).map(toSummary) };

  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { data, error } = await client.from("ai_conversations").select("id,title,updated_at").eq("user_id", actor.userId).order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { source, conversations: (data ?? []).map((row: { id: string; title: string; updated_at: string }) => ({ id: row.id, title: row.title, updatedAt: row.updated_at })) };
}

async function getOwnedConversationId(actor: Actor, source: "demo" | "supabase", conversationId: string): Promise<string | null> {
  if (source === "demo") return getDemoConversation(actor.schoolId, actor.userId, conversationId)?.id ?? null;
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { data, error } = await client.from("ai_conversations").select("id").eq("id", conversationId).eq("user_id", actor.userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.id ?? null;
}

export async function renameConversation(actor: Actor, conversationId: string, title: string): Promise<void> {
  const source = await assertActor(actor);
  const ownedId = await getOwnedConversationId(actor, source, conversationId);
  if (!ownedId) throw new Error("FORBIDDEN: conversationAccess");
  const updatedAt = new Date().toISOString();
  if (source === "demo") return updateDemoConversation(conversationId, { title, updatedAt });
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { error } = await client.from("ai_conversations").update({ title, updated_at: updatedAt }).eq("id", conversationId).eq("user_id", actor.userId);
  if (error) throw new Error(error.message);
}

export async function deleteConversation(actor: Actor, conversationId: string): Promise<void> {
  const source = await assertActor(actor);
  if (source === "demo") {
    if (!deleteDemoConversation(actor.schoolId, actor.userId, conversationId)) throw new Error("FORBIDDEN: conversationAccess");
    return;
  }
  const ownedId = await getOwnedConversationId(actor, source, conversationId);
  if (!ownedId) throw new Error("FORBIDDEN: conversationAccess");
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { error } = await client.from("ai_conversations").delete().eq("id", conversationId).eq("user_id", actor.userId);
  if (error) throw new Error(error.message);
}

export async function getRecentMessages(actor: Actor, conversationId: string | null, limit = 6): Promise<AIMessageSummary[]> {
  if (!conversationId) return [];
  const source = await assertActor(actor);
  const ownedId = await getOwnedConversationId(actor, source, conversationId);
  if (!ownedId) throw new Error("FORBIDDEN: conversationAccess");

  if (source === "demo") {
    return listDemoMessages(conversationId)
      .slice(-limit)
      .map((message) => ({ role: message.role, content: message.content, intent: message.intent, createdAt: message.createdAt }));
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { data, error } = await client
    .from("ai_messages")
    .select("role,content,intent,created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return ((data ?? []) as { role: "user" | "assistant"; content: string; intent: AIIntent | null; created_at: string }[])
    .reverse()
    .map((row) => ({ role: row.role, content: row.content, intent: row.intent, createdAt: row.created_at }));
}

/** Ensures a conversation exists (creating one titled from the first user message when needed)
 * and returns its id. Never allows writing into a conversation the actor does not own. */
export async function ensureConversation(actor: Actor, conversationId: string | null, firstMessage: string): Promise<{ id: string; source: "demo" | "supabase" }> {
  const source = await assertActor(actor);
  const now = new Date().toISOString();

  if (conversationId) {
    const ownedId = await getOwnedConversationId(actor, source, conversationId);
    if (!ownedId) throw new Error("FORBIDDEN: conversationAccess");
    return { id: ownedId, source };
  }

  const id = crypto.randomUUID();
  const title = autoTitle(firstMessage);
  if (source === "demo") {
    createDemoConversation({ id, schoolId: actor.schoolId, userId: actor.userId, title, createdAt: now, updatedAt: now });
    return { id, source };
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { data, error } = await client.from("ai_conversations").insert({ id, school_id: actor.schoolId, user_id: actor.userId, title }).select("id").single();
  if (error || !data) throw new Error(error?.message ?? "CONVERSATION_CREATE_FAILED");
  return { id: data.id as string, source };
}

export async function appendMessage(
  actor: Actor,
  source: "demo" | "supabase",
  conversationId: string,
  message: { role: "user" | "assistant"; content: string; intent: AIIntent | null; metadata: Record<string, unknown> },
): Promise<void> {
  const now = new Date().toISOString();
  if (source === "demo") {
    appendDemoMessage({ id: crypto.randomUUID(), conversationId, ...message, createdAt: now });
    updateDemoConversation(conversationId, { updatedAt: now });
    return;
  }
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("SUPABASE_NOT_CONFIGURED");
  const { error: insertError } = await client.from("ai_messages").insert({
    conversation_id: conversationId,
    role: message.role,
    content: message.content,
    intent: message.intent,
    metadata: message.metadata,
  });
  if (insertError) throw new Error(insertError.message);
  const { error: updateError } = await client.from("ai_conversations").update({ updated_at: now }).eq("id", conversationId).eq("user_id", actor.userId);
  if (updateError) throw new Error(updateError.message);
}
