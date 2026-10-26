-- Migration: Automatic Profile Creation & Role Guard for New Supabase Auth Users
-- Ensures self-signup creates public.profiles safely without manual DB intervention.
-- Prevents self-promotion to DIRECTOR or DEPUTY.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school_id uuid;
  v_role text;
  v_full_name text;
  v_first_name text;
  v_last_name text;
  v_join_code text;
  v_class_id uuid;
begin
  -- 1. Determine school_id (default to the first registered school)
  select id into v_school_id from public.schools order by created_at asc limit 1;
  if v_school_id is null then
    insert into public.schools (name) values ('MektepAI мектебі') returning id into v_school_id;
  end if;

  -- 2. Extract and sanitize role (STRICT: only STUDENT, TEACHER, PARENT allowed on self-signup)
  v_role := coalesce(new.raw_user_meta_data->>'role', 'STUDENT');
  if v_role not in ('STUDENT', 'TEACHER', 'PARENT') then
    v_role := 'STUDENT';
  end if;

  -- 3. Extract names
  v_full_name := trim(coalesce(new.raw_user_meta_data->>'full_name', ''));
  if v_full_name = '' then
    v_first_name := split_part(new.email, '@', 1);
    v_last_name := 'Пайдаланушы';
  else
    v_first_name := split_part(v_full_name, ' ', 1);
    v_last_name := nullif(trim(substring(v_full_name from length(v_first_name) + 1)), '');
    if v_last_name is null then
      v_last_name := 'Оқушы';
    end if;
  end if;

  -- 4. Insert user into public.profiles
  insert into public.profiles (
    user_id,
    school_id,
    role,
    first_name,
    last_name,
    preferred_language
  ) values (
    new.id,
    v_school_id,
    v_role,
    v_first_name,
    v_last_name,
    'kk'
  )
  on conflict (user_id) do nothing;

  -- 5. If STUDENT with join_code, automatically connect to class
  v_join_code := trim(coalesce(new.raw_user_meta_data->>'join_code', ''));
  if v_role = 'STUDENT' and v_join_code <> '' then
    select id into v_class_id from public.classes
    where school_id = v_school_id and (lower(join_code) = lower(v_join_code) or lower(name) = lower(v_join_code))
    limit 1;

    if v_class_id is not null then
      insert into public.class_memberships (class_id, student_id)
      values (v_class_id, new.id)
      on conflict do nothing;
    end if;
  end if;

  return new;
end;
$$;

-- Trigger execution on auth.users insert
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profile update RLS policy: users may edit own profile details (excluding role and school_id)
drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile"
  on public.profiles
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and role = (select p.role from public.profiles p where p.user_id = (select auth.uid()))
    and school_id = (select p.school_id from public.profiles p where p.user_id = (select auth.uid()))
  );

