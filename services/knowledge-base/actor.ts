// Generic actor/session resolution now lives in lib/auth/actor.ts; re-exported here
// to avoid duplicating auth logic while keeping existing Knowledge Base imports stable.
export { resolveActor as resolveKnowledgeBaseActor, assertActor as assertKnowledgeBaseActor } from "@/lib/auth/actor";
