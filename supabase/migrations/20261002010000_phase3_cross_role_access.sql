-- Phase 3 additive migration: Cross-role workflow and security policy hardening
-- Safe additive changes only: preserves existing tables, policies, and seed data.

-- 1. Ensure teachers and administrators can update submissions when reviewing/grading
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'submissions' and policyname = 'teachers review submissions for own assignments'
  ) then
    create policy "teachers review submissions for own assignments" on public.submissions
      for update to authenticated
      using (
        exists (
          select 1 from public.assignments a
          where a.id = submissions.assignment_id
            and (a.teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'))
        )
      )
      with check (
        exists (
          select 1 from public.assignments a
          where a.id = submissions.assignment_id
            and (a.teacher_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR'))
        )
      );
  end if;
end $$;

-- 2. Allow administration to insert grades when required
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'grades' and policyname = 'admins insert grades'
  ) then
    create policy "admins insert grades" on public.grades
      for insert to authenticated
      with check (
        school_id = (select public.current_school_id())
        and (select public.current_role()) in ('DEPUTY','DIRECTOR')
      );
  end if;
end $$;

-- 3. Ensure students cannot update their submission once it is marked as 'reviewed'
do $$
begin
  -- Existing policy "students update own pending submissions" only allows status = 'SUBMITTED'
  -- This is already secured. Adding an explicit index to optimize cross-role lookup:
  create index if not exists idx_submissions_assignment_student on public.submissions(assignment_id, student_id);
end $$;
