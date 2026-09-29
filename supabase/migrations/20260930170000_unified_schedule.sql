-- Canonical schedule extension. Existing public.schedule remains the source table.
create table public.academic_years (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  name text not null, starts_on date not null, ends_on date not null, active boolean not null default false,
  unique(school_id,name), check(ends_on > starts_on)
);
create table public.terms (
  id uuid primary key default gen_random_uuid(), academic_year_id uuid not null references public.academic_years(id) on delete cascade,
  name text not null, starts_on date not null, ends_on date not null, unique(academic_year_id,name), check(ends_on > starts_on)
);
create table public.rooms (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  number text not null, name text not null default '', floor integer, unique(school_id,number)
);

alter table public.schedule add column if not exists academic_year_id uuid references public.academic_years(id) on delete set null;
alter table public.schedule add column if not exists term_id uuid references public.terms(id) on delete set null;
alter table public.schedule add column if not exists room_id uuid references public.rooms(id) on delete set null;
alter table public.schedule add column if not exists weekday smallint check (weekday between 1 and 7);
alter table public.schedule add column if not exists lesson_number smallint;
alter table public.schedule add column if not exists date_override date;
alter table public.schedule add column if not exists status text not null default 'scheduled' check (status in ('scheduled','cancelled','moved','substitute'));
alter table public.schedule add column if not exists substitute_teacher_id uuid references public.profiles(user_id) on delete set null;
alter table public.schedule add column if not exists updated_at timestamptz not null default now();
create index schedule_school_weekday_idx on public.schedule(school_id,weekday,starts_at);
create index schedule_teacher_status_idx on public.schedule(teacher_id,status,starts_at);
create index schedule_class_status_idx on public.schedule(class_id,status,starts_at);
create index schedule_room_time_idx on public.schedule(room_id,starts_at,ends_at);

alter table public.academic_years enable row level security;
alter table public.terms enable row level security;
alter table public.rooms enable row level security;
create policy "school members read academic years" on public.academic_years for select to authenticated using (school_id = (select public.current_school_id()));
create policy "school members read terms" on public.terms for select to authenticated using (exists(select 1 from public.academic_years y where y.id = academic_year_id and y.school_id = (select public.current_school_id())));
create policy "school members read rooms" on public.rooms for select to authenticated using (school_id = (select public.current_school_id()));

-- Existing schedule RLS policies remain the enforcement boundary; these policies add canonical role filtering.
create policy "students read schedule through own class" on public.schedule for select to authenticated using (
  school_id = (select public.current_school_id()) and (
    teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or
    exists(select 1 from public.class_memberships cm where cm.class_id = schedule.class_id and cm.student_id = (select auth.uid())) or
    exists(select 1 from public.class_memberships cm join public.parent_links p on p.student_id = cm.student_id where cm.class_id = schedule.class_id and p.parent_id = (select auth.uid()) and p.approved_at is not null)
  )
);

create function public.schedule_conflicts(p_class_id uuid, p_teacher_id uuid, p_room_id uuid, p_starts_at timestamptz, p_ends_at timestamptz, p_exclude_id uuid default null) returns table(conflict_type text, conflicting_id uuid)
language sql stable security definer set search_path = ''
as $$
  select 'CLASS'::text, s.id from public.schedule s where s.class_id = p_class_id and s.id is distinct from p_exclude_id and s.status <> 'cancelled' and s.starts_at < p_ends_at and s.ends_at > p_starts_at
  union all select 'TEACHER'::text, s.id from public.schedule s where s.teacher_id = p_teacher_id and s.id is distinct from p_exclude_id and s.status <> 'cancelled' and s.starts_at < p_ends_at and s.ends_at > p_starts_at
  union all select 'ROOM'::text, s.id from public.schedule s where p_room_id is not null and s.room_id = p_room_id and s.id is distinct from p_exclude_id and s.status <> 'cancelled' and s.starts_at < p_ends_at and s.ends_at > p_starts_at;
$$;
revoke all on function public.schedule_conflicts(uuid,uuid,uuid,timestamptz,timestamptz,uuid) from public;
grant execute on function public.schedule_conflicts(uuid,uuid,uuid,timestamptz,timestamptz,uuid) to authenticated;
