-- Additive administration slice. Director-only controls are separate from Deputy operations.
alter table public.profiles add column if not exists is_active boolean not null default true;
alter table public.profiles add column if not exists is_teacher_approved boolean not null default false;
alter table public.classes add column if not exists archived_at timestamptz;
alter table public.subjects add column if not exists archived_at timestamptz;

create table public.school_settings (
  school_id uuid primary key references public.schools(id) on delete cascade,
  display_name text not null,
  address text not null default '', phone text not null default '', academic_year text not null default '2026-2027',
  updated_by uuid references public.profiles(user_id) on delete set null, updated_at timestamptz not null default now()
);
create table public.school_events (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  created_by uuid not null references public.profiles(user_id) on delete restrict, title text not null,
  description text not null default '', starts_at timestamptz not null, location text not null default '',
  audience text not null default 'ALL' check (audience in ('ALL','TEACHERS','STUDENTS','PARENTS','CLASS')),
  priority text not null default 'NORMAL' check (priority in ('NORMAL','IMPORTANT','URGENT')),
  published boolean not null default false, archived_at timestamptz, created_at timestamptz not null default now()
);
create table public.school_announcements (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  created_by uuid not null references public.profiles(user_id) on delete restrict, title text not null, body text not null,
  audience text not null default 'ALL' check (audience in ('ALL','TEACHERS','STUDENTS','PARENTS','CLASS')),
  class_id uuid references public.classes(id) on delete set null, published boolean not null default false,
  archived_at timestamptz, created_at timestamptz not null default now()
);
create table public.emergency_alerts (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  created_by uuid not null references public.profiles(user_id) on delete restrict, title text not null, message text not null,
  location text not null default '', instruction text not null default '',
  severity text not null default 'IMPORTANT' check (severity in ('IMPORTANT','CRITICAL')),
  active boolean not null default false, expires_at timestamptz, created_at timestamptz not null default now()
);
create table public.audit_logs_admin (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  actor_id uuid not null references public.profiles(user_id) on delete restrict, role text not null, action text not null,
  entity text not null, entity_id uuid, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);

alter table public.school_settings enable row level security;
alter table public.school_events enable row level security;
alter table public.school_announcements enable row level security;
alter table public.emergency_alerts enable row level security;
alter table public.audit_logs_admin enable row level security;

create policy "admins read school settings" on public.school_settings for select to authenticated using (school_id = (select public.current_school_id()));
create policy "directors update school settings" on public.school_settings for all to authenticated using ((select public.current_role()) = 'DIRECTOR' and school_id = (select public.current_school_id())) with check ((select public.current_role()) = 'DIRECTOR' and school_id = (select public.current_school_id()));
create policy "admins read events" on public.school_events for select to authenticated using (school_id = (select public.current_school_id()));
create policy "admins manage events" on public.school_events for all to authenticated using ((select public.current_role()) in ('DEPUTY','DIRECTOR') and school_id = (select public.current_school_id())) with check ((select public.current_role()) in ('DEPUTY','DIRECTOR') and school_id = (select public.current_school_id()));
create policy "admins read announcements" on public.school_announcements for select to authenticated using (school_id = (select public.current_school_id()));
create policy "admins manage announcements" on public.school_announcements for all to authenticated using ((select public.current_role()) in ('DEPUTY','DIRECTOR') and school_id = (select public.current_school_id())) with check ((select public.current_role()) in ('DEPUTY','DIRECTOR') and school_id = (select public.current_school_id()));
create policy "admins read emergencies" on public.emergency_alerts for select to authenticated using (school_id = (select public.current_school_id()));
create policy "admins manage emergencies" on public.emergency_alerts for all to authenticated using ((select public.current_role()) in ('DEPUTY','DIRECTOR') and school_id = (select public.current_school_id())) with check ((select public.current_role()) in ('DEPUTY','DIRECTOR') and school_id = (select public.current_school_id()));
create policy "directors read admin audit" on public.audit_logs_admin for select to authenticated using ((select public.current_role()) = 'DIRECTOR' and school_id = (select public.current_school_id()));
create policy "admins insert admin audit" on public.audit_logs_admin for insert to authenticated with check ((select public.current_role()) in ('DEPUTY','DIRECTOR') and actor_id = (select auth.uid()) and school_id = (select public.current_school_id()));
