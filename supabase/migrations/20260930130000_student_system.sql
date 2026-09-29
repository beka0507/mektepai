-- Additive extension for the Student system slice. Does not modify prior tables/policies.
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists birth_date date;
alter table public.classes add column if not exists join_code text unique;
alter table public.grades add column if not exists grade_type text not null default 'REGULAR' check (grade_type in ('BJB','TJB','REGULAR'));
alter table public.grades add column if not exists subject_id uuid references public.subjects(id) on delete set null;

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  schedule_id uuid references public.schedule(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  occurred_on date not null default current_date,
  status text not null check (status in ('PRESENT','EXCUSED','ABSENT')),
  note text,
  created_at timestamptz not null default now()
);
create index attendance_student_date_idx on public.attendance(student_id, occurred_on desc);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  title text not null,
  description text not null default '',
  icon text not null default 'star',
  earned_at timestamptz not null default now()
);
create index achievements_student_idx on public.achievements(student_id, earned_at desc);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  content text not null default '',
  status text not null default 'SUBMITTED' check (status in ('SUBMITTED','LATE','GRADED')),
  submitted_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

alter table public.attendance enable row level security;
alter table public.achievements enable row level security;
alter table public.submissions enable row level security;

create policy "own or approved parent or school attendance" on public.attendance for select to authenticated using (school_id = (select public.current_school_id()) and (student_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.classes c where c.id = class_id and c.class_teacher_id = (select auth.uid())) or exists (select 1 from public.parent_links p where p.student_id = attendance.student_id and p.parent_id = (select auth.uid()) and p.approved_at is not null)));
create policy "own or school achievements" on public.achievements for select to authenticated using (school_id = (select public.current_school_id()) and (student_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.parent_links p where p.student_id = achievements.student_id and p.parent_id = (select auth.uid()) and p.approved_at is not null)));
create policy "students read own or taught submissions" on public.submissions for select to authenticated using (student_id = (select auth.uid()) or exists (select 1 from public.assignments a where a.id = assignment_id and a.teacher_id = (select auth.uid())) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
create policy "students insert own submissions" on public.submissions for insert to authenticated with check (student_id = (select auth.uid()) and exists (select 1 from public.class_memberships cm join public.assignments a on a.class_id = cm.class_id where a.id = assignment_id and cm.student_id = (select auth.uid())));
create policy "students update own pending submissions" on public.submissions for update to authenticated using (student_id = (select auth.uid()) and status = 'SUBMITTED') with check (student_id = (select auth.uid()));

-- Narrow, security-definer mutation paths so the profiles table needs no broad client-facing UPDATE policy.
create function public.update_own_profile(p_first_name text, p_last_name text, p_phone text, p_birth_date date) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles
  set first_name = p_first_name, last_name = p_last_name, phone = p_phone, birth_date = p_birth_date
  where user_id = auth.uid();
end;
$$;
revoke all on function public.update_own_profile(text,text,text,date) from public;
grant execute on function public.update_own_profile(text,text,text,date) to authenticated;

create function public.join_class_by_code(p_code text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v_class_id uuid; v_school_id uuid;
begin
  select school_id into v_school_id from public.profiles where user_id = auth.uid();
  if v_school_id is null then raise exception 'PROFILE_NOT_FOUND'; end if;
  select id into v_class_id from public.classes where join_code = p_code and school_id = v_school_id;
  if v_class_id is null then raise exception 'CLASS_NOT_FOUND'; end if;
  insert into public.class_memberships (class_id, student_id) values (v_class_id, auth.uid()) on conflict do nothing;
  return v_class_id;
end;
$$;
revoke all on function public.join_class_by_code(text) from public;
grant execute on function public.join_class_by_code(text) to authenticated;
