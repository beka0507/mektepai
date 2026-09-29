-- Additive Teacher system extension. Existing Student tables and policies remain intact.
create table public.teacher_subjects (
  teacher_id uuid not null references public.profiles(user_id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  primary key (teacher_id, subject_id)
);
create table public.teacher_classes (
  teacher_id uuid not null references public.profiles(user_id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  primary key (teacher_id, class_id)
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  teacher_id uuid not null references public.profiles(user_id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  schedule_id uuid references public.schedule(id) on delete set null,
  title text not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);
create table public.teacher_materials (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  teacher_id uuid not null references public.profiles(user_id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  class_id uuid references public.classes(id) on delete set null,
  title text not null,
  description text not null default '',
  file_path text,
  mime_type text,
  created_at timestamptz not null default now()
);
create index teacher_classes_teacher_idx on public.teacher_classes(teacher_id);
create index teacher_lessons_teacher_idx on public.lessons(teacher_id, created_at desc);
create index teacher_materials_owner_idx on public.teacher_materials(teacher_id, created_at desc);

alter table public.teacher_subjects enable row level security;
alter table public.teacher_classes enable row level security;
alter table public.lessons enable row level security;
alter table public.teacher_materials enable row level security;

create policy "teachers read own subject links" on public.teacher_subjects for select to authenticated using (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
create policy "teachers read own class links" on public.teacher_classes for select to authenticated using (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
create policy "teachers manage own lessons" on public.lessons for select to authenticated using (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
create policy "teachers create own lessons" on public.lessons for insert to authenticated with check (teacher_id = (select auth.uid()) and school_id = (select public.current_school_id()) and exists (select 1 from public.teacher_classes tc where tc.teacher_id = (select auth.uid()) and tc.class_id = lessons.class_id));
create policy "teachers read own materials" on public.teacher_materials for select to authenticated using (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
create policy "teachers create own materials" on public.teacher_materials for insert to authenticated with check (teacher_id = (select auth.uid()) and school_id = (select public.current_school_id()));
create policy "teachers update own materials" on public.teacher_materials for update to authenticated using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));

create policy "teachers read own assignment classes" on public.assignments for select to authenticated using (school_id = (select public.current_school_id()) and (teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR')));
create policy "teachers create own assignments" on public.assignments for insert to authenticated with check (school_id = (select public.current_school_id()) and teacher_id = (select auth.uid()) and exists (select 1 from public.teacher_classes tc where tc.teacher_id = (select auth.uid()) and tc.class_id = assignments.class_id));
create policy "teachers update own assignments" on public.assignments for update to authenticated using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy "teachers read submissions for own assignments" on public.submissions for select to authenticated using (exists (select 1 from public.assignments a where a.id = assignment_id and a.teacher_id = (select auth.uid())) or student_id = (select auth.uid()));
create policy "teachers update grades for own assignments" on public.grades for insert to authenticated with check (teacher_id = (select auth.uid()) and exists (select 1 from public.assignments a where a.id = assignment_id and a.teacher_id = (select auth.uid())));
create policy "teachers update own grades" on public.grades for update to authenticated using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));

alter table public.attendance enable row level security;
create policy "teachers manage attendance in own classes" on public.attendance for insert to authenticated with check (school_id = (select public.current_school_id()) and exists (select 1 from public.teacher_classes tc where tc.teacher_id = (select auth.uid()) and tc.class_id = attendance.class_id));
create policy "teachers read attendance in own classes" on public.attendance for select to authenticated using (exists (select 1 from public.teacher_classes tc where tc.teacher_id = (select auth.uid()) and tc.class_id = attendance.class_id) or student_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'));
