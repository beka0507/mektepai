-- Unified Academic Core extends existing canonical academic tables; no duplicate assignment/grade/attendance tables.
alter table public.assignments add column if not exists instructions text not null default '';
alter table public.assignments add column if not exists max_score numeric(6,2) not null default 100 check (max_score > 0);
alter table public.assignments add column if not exists status text not null default 'published' check (status in ('draft','published','closed','archived'));
alter table public.assignments add column if not exists updated_at timestamptz not null default now();
alter table public.submissions add column if not exists file_id uuid;
alter table public.submissions add column if not exists score numeric(6,2) check (score is null or score >= 0);
alter table public.submissions add column if not exists feedback text;
alter table public.submissions add column if not exists graded_at timestamptz;
alter table public.submissions add column if not exists graded_by uuid references public.profiles(user_id) on delete set null;
alter table public.submissions add column if not exists status text not null default 'submitted' check (status in ('not_submitted','submitted','late','reviewed','returned'));
alter table public.grades add column if not exists score numeric(6,2);
alter table public.grades add column if not exists max_score numeric(6,2) not null default 100 check (max_score > 0);
alter table public.grades add column if not exists graded_at timestamptz;
alter table public.grades add column if not exists graded_by uuid references public.profiles(user_id) on delete set null;
alter table public.attendance add column if not exists reason text;
alter table public.attendance add column if not exists recorded_by uuid references public.profiles(user_id) on delete set null;
alter table public.attendance add column if not exists lesson_id uuid references public.lessons(id) on delete set null;
alter table public.attendance drop constraint if exists attendance_status_check;
alter table public.attendance add constraint attendance_status_check check (status in ('PRESENT','ABSENT','EXCUSED','LATE'));
create index assignments_due_status_idx on public.assignments(school_id,status,due_at);
create index submissions_assignment_status_idx on public.submissions(assignment_id,status);
create index submissions_student_status_idx on public.submissions(student_id,status);
create index grades_student_subject_type_idx on public.grades(student_id,subject_id,grade_type);
create index attendance_school_date_idx on public.attendance(school_id,occurred_on,status);

-- Tighten mutation checks around the existing canonical rows.
create policy "students read published assignments" on public.assignments for select to authenticated using (school_id = (select public.current_school_id()) and status = 'published' and exists (select 1 from public.class_memberships cm where cm.class_id = assignments.class_id and cm.student_id = (select auth.uid())));
create policy "students read own submissions core" on public.submissions for select to authenticated using (student_id = (select auth.uid()) or exists (select 1 from public.assignments a where a.id = assignment_id and a.teacher_id = (select auth.uid())));
create policy "students read own grades core" on public.grades for select to authenticated using (student_id = (select auth.uid()));
create policy "parents read approved child grades core" on public.grades for select to authenticated using (exists (select 1 from public.parent_links p where p.student_id = grades.student_id and p.parent_id = (select auth.uid()) and p.approved_at is not null and coalesce(p.status,'APPROVED') = 'APPROVED'));
create policy "parents read approved child attendance core" on public.attendance for select to authenticated using (exists (select 1 from public.parent_links p where p.student_id = attendance.student_id and p.parent_id = (select auth.uid()) and p.approved_at is not null and coalesce(p.status,'APPROVED') = 'APPROVED'));
