-- AI Gateway foundation: extend the existing canonical ai_conversations/ai_messages tables
-- (created in 20260930120000_initial_schema.sql) with the columns the Gateway needs. No new
-- conversation/message tables are created.
alter table public.ai_conversations add column if not exists updated_at timestamptz not null default now();
alter table public.ai_messages add column if not exists intent text;
alter table public.ai_messages add column if not exists metadata jsonb not null default '{}'::jsonb;

create index if not exists ai_messages_conversation_created_idx on public.ai_messages(conversation_id, created_at);

-- Owners may rename their own conversation (title) or have updated_at bumped on new messages.
create policy "users update own AI conversations" on public.ai_conversations for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and school_id = (select public.current_school_id()));
