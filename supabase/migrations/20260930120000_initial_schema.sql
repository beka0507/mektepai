create extension if not exists pgcrypto;

create table public.schools (
  id uuid primary key default gen_random_uuid(), name text not null,
  timezone text not null default 'Asia/Almaty', created_at timestamptz not null default now()
);
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  role text not null check (role in ('STUDENT','TEACHER','PARENT','DEPUTY','DIRECTOR')),
  first_name text not null, last_name text not null,
  preferred_language text not null default 'kk' check (preferred_language in ('kk','ru','en')),
  created_at timestamptz not null default now()
);
create table public.classes (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  name text not null, academic_year text not null,
  class_teacher_id uuid references public.profiles(user_id) on delete set null,
  unique (school_id,name,academic_year)
);
create table public.class_memberships (
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  primary key (class_id,student_id)
);
create table public.parent_links (
  parent_id uuid not null references public.profiles(user_id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  approved_at timestamptz, approved_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(), primary key (parent_id,student_id), check (parent_id <> student_id)
);
create table public.subjects (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  name text not null, unique (school_id,name)
);
create table public.schedule (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  teacher_id uuid references public.profiles(user_id) on delete set null,
  starts_at timestamptz not null, ends_at timestamptz not null, room text, check (ends_at > starts_at)
);
create index schedule_school_starts_idx on public.schedule(school_id,starts_at);
create index class_memberships_student_idx on public.class_memberships(student_id);
create index profiles_school_role_idx on public.profiles(school_id,role);
create table public.assignments (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  teacher_id uuid not null references public.profiles(user_id) on delete restrict,
  title text not null, description text not null default '', due_at timestamptz, created_at timestamptz not null default now()
);
create table public.grades (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  teacher_id uuid not null references public.profiles(user_id) on delete restrict,
  value numeric(4,2) not null check (value >= 0 and value <= 100), feedback text, created_at timestamptz not null default now()
);
create index grades_student_created_idx on public.grades(student_id,created_at desc);
create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  uploaded_by uuid references public.profiles(user_id) on delete set null, title text not null, storage_path text not null,
  visibility text not null default 'SCHOOL' check (visibility in ('SCHOOL','TEACHERS','PRIVATE')),
  published_at date, created_at timestamptz not null default now()
);
create index documents_school_visibility_idx on public.knowledge_documents(school_id,visibility);
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  title text not null default 'Жаңа әңгіме', created_at timestamptz not null default now()
);
create index conversations_owner_idx on public.ai_conversations(user_id,created_at desc);
create table public.ai_messages (
  id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')), content text not null, created_at timestamptz not null default now()
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), school_id uuid not null references public.schools(id) on delete cascade,
  actor_id uuid references public.profiles(user_id) on delete set null, action text not null,
  resource_type text not null, resource_id uuid, created_at timestamptz not null default now()
);

create function public.current_school_id() returns uuid language sql stable security definer set search_path = ''
as $$ select school_id from public.profiles where user_id = (select auth.uid()) $$;
create function public.current_role() returns text language sql stable security definer set search_path = ''
as $$ select role from public.profiles where user_id = (select auth.uid()) $$;

alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_memberships enable row level security;
alter table public.parent_links enable row level security;
alter table public.subjects enable row level security;
alter table public.schedule enable row level security;
alter table public.assignments enable row level security;
alter table public.grades enable row level security;
alter table public.knowledge_documents enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.audit_logs enable row level security;

create policy "school members read own school" on public.schools for select to authenticated using (id = (select public.current_school_id()));
create policy "self or school admins read profiles" on public.profiles for select to authenticated using (user_id = (select auth.uid()) or (school_id = (select public.current_school_id()) and (select public.current_role()) in ('DEPUTY','DIRECTOR')));
create policy "school members read classes" on public.classes for select to authenticated using (school_id = (select public.current_school_id()));
create policy "authorized class membership read" on public.class_memberships for select to authenticated using (student_id = (select auth.uid()) or exists (select 1 from public.classes c where c.id = class_id and c.school_id = (select public.current_school_id()) and c.class_teacher_id = (select auth.uid())) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
create policy "parents read own link and school admins read links" on public.parent_links for select to authenticated using (parent_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') and exists (select 1 from public.profiles p where p.user_id = parent_id and p.school_id = (select public.current_school_id())));
create policy "school members read subjects" on public.subjects for select to authenticated using (school_id = (select public.current_school_id()));
create policy "class scoped schedule reads" on public.schedule for select to authenticated using (school_id = (select public.current_school_id()) and (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.class_memberships cm where cm.class_id = schedule.class_id and cm.student_id = (select auth.uid())) or exists (select 1 from public.class_memberships cm join public.parent_links p on p.student_id = cm.student_id where cm.class_id = schedule.class_id and p.parent_id = (select auth.uid()) and p.approved_at is not null)));
create policy "class members read assignments" on public.assignments for select to authenticated using (school_id = (select public.current_school_id()) and (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.class_memberships cm where cm.class_id = assignments.class_id and cm.student_id = (select auth.uid())) or exists (select 1 from public.class_memberships cm join public.parent_links p on p.student_id = cm.student_id where cm.class_id = assignments.class_id and p.parent_id = (select auth.uid()) and p.approved_at is not null)));
create policy "own or approved parent or school grades" on public.grades for select to authenticated using (school_id = (select public.current_school_id()) and (student_id = (select auth.uid()) or teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.parent_links p where p.student_id = grades.student_id and p.parent_id = (select auth.uid()) and p.approved_at is not null)));
create policy "role scoped knowledge documents" on public.knowledge_documents for select to authenticated using (school_id = (select public.current_school_id()) and (uploaded_by = (select auth.uid()) or (visibility = 'SCHOOL' and (select public.current_role()) in ('STUDENT','TEACHER','PARENT','DEPUTY','DIRECTOR')) or (visibility = 'TEACHERS' and (select public.current_role()) in ('TEACHER','DEPUTY','DIRECTOR')) or (select public.current_role()) = 'DIRECTOR'));
create policy "users read own AI conversations" on public.ai_conversations for select to authenticated using (user_id = (select auth.uid()));
create policy "users create own AI conversations" on public.ai_conversations for insert to authenticated with check (user_id = (select auth.uid()) and school_id = (select public.current_school_id()));
create policy "users delete own AI conversations" on public.ai_conversations for delete to authenticated using (user_id = (select auth.uid()));
create policy "users read own AI messages" on public.ai_messages for select to authenticated using (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
create policy "users create messages in own conversations" on public.ai_messages for insert to authenticated with check (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
create policy "directors read audit logs" on public.audit_logs for select to authenticated using (school_id = (select public.current_school_id()) and (select public.current_role()) = 'DIRECTOR');
revoke all on function public.current_school_id() from public;
revoke all on function public.current_role() from public;
grant execute on function public.current_school_id() to authenticated;
grant execute on function public.current_role() to authenticated;