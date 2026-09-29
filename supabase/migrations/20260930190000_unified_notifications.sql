-- Canonical cross-role notifications. Existing parent_notifications remains legacy for backward compatibility.
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  recipient_user_id uuid not null references public.profiles(user_id) on delete cascade,
  category text not null check (category in ('urgent','school','study','personal')),
  type text not null,
  title text not null,
  message text not null default '',
  source_type text not null,
  source_id uuid,
  priority text not null default 'normal' check (priority in ('low','normal','high','critical')),
  read_at timestamptz,
  action_url text,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create table public.notification_preferences (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  school_announcements boolean not null default true,
  assignments boolean not null default true,
  grades boolean not null default true,
  attendance boolean not null default true,
  events boolean not null default true,
  emergency boolean not null default true,
  updated_at timestamptz not null default now()
);
create index notifications_recipient_created_idx on public.notifications(recipient_user_id,created_at desc);
create index notifications_school_category_idx on public.notifications(school_id,category,priority);
create index notifications_unread_idx on public.notifications(recipient_user_id,read_at) where read_at is null;

alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
create policy "users read own notifications" on public.notifications for select to authenticated using (recipient_user_id = (select auth.uid()) and school_id = (select public.current_school_id()));
create policy "users mark own notifications" on public.notifications for update to authenticated using (recipient_user_id = (select auth.uid())) with check (recipient_user_id = (select auth.uid()));
create policy "users delete own notifications" on public.notifications for delete to authenticated using (recipient_user_id = (select auth.uid()));
create policy "users read own notification preferences" on public.notification_preferences for select to authenticated using (user_id = (select auth.uid()));
create policy "users update own notification preferences" on public.notification_preferences for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.create_notification(p_recipient uuid,p_category text,p_type text,p_title text,p_message text,p_source_type text,p_source_id uuid,p_priority text,p_action_url text) returns uuid
language plpgsql security definer set search_path = ''
as $$ declare v_id uuid; v_school uuid; begin
  select school_id into v_school from public.profiles where user_id = p_recipient;
  if v_school is null or v_school <> public.current_school_id() then raise exception 'RECIPIENT_SCOPE_DENIED'; end if;
  insert into public.notifications(school_id,recipient_user_id,category,type,title,message,source_type,source_id,priority,action_url) values(v_school,p_recipient,p_category,p_type,p_title,p_message,p_source_type,p_source_id,p_priority,p_action_url) returning id into v_id;
  return v_id;
end; $$;
revoke all on function public.create_notification(uuid,text,text,text,text,text,uuid,text,text) from public;
grant execute on function public.create_notification(uuid,text,text,text,text,text,uuid,text,text) to authenticated;
