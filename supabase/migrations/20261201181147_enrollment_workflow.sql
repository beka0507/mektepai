-- Enrollment requests: privilege is granted only after a school administrator reviews it.
alter table public.profiles add column if not exists onboarding_required boolean not null default false;

create table if not exists public.enrollment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(user_id) on delete cascade,
  school_id uuid not null references public.schools(id),
  requested_role text not null check (requested_role in ('STUDENT','TEACHER','PARENT','DEPUTY','DIRECTOR')),
  full_name text not null check (char_length(full_name) between 2 and 160),
  details text not null check (char_length(details) between 1 and 240),
  class_id uuid references public.classes(id),
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','REJECTED')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(user_id),
  review_note text
);
alter table public.enrollment_requests enable row level security;
revoke all on public.enrollment_requests from public, anon, authenticated;
grant select, insert, update on public.enrollment_requests to service_role;

create or replace function private.protect_profile_authorization()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (current_user = 'authenticated' or (select auth.jwt()->>'role') = 'authenticated')
  and (new.user_id is distinct from old.user_id
    or new.school_id is distinct from old.school_id
    or new.role is distinct from old.role
    or new.is_active is distinct from old.is_active
    or new.is_teacher_approved is distinct from old.is_teacher_approved
    or new.onboarding_required is distinct from old.onboarding_required)
  then raise exception 'Profile authorization fields are managed by the school administrator' using errcode='42501'; end if;
  return new;
end;
$$;

create or replace function public.current_school_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select school_id from public.profiles where user_id=(select auth.uid()) and is_active and not onboarding_required
  and (role <> 'TEACHER' or is_teacher_approved)
$$;

create or replace function public."current_role"()
returns text language sql stable security definer set search_path = '' as $$
  select role from public.profiles where user_id=(select auth.uid()) and is_active and not onboarding_required
  and (role <> 'TEACHER' or is_teacher_approved)
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_school uuid; v_name text;
begin
  select id into v_school from public.schools order by created_at,id limit 1;
  if v_school is null then raise exception 'No school configured'; end if;
  v_name := left(trim(coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name',split_part(new.email,'@',1),'User')),160);
  if v_name='' then v_name:='User'; end if;
  insert into public.profiles(user_id,school_id,role,first_name,last_name,preferred_language,is_active,is_teacher_approved,onboarding_required)
  values(new.id,v_school,'STUDENT',split_part(v_name,' ',1),coalesce(nullif(trim(substring(v_name from length(split_part(v_name,' ',1))+1)),''),'Пайдаланушы'),'kk',false,false,true)
  on conflict(user_id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.submit_enrollment(p_actor uuid,p_school uuid,p_role text,p_name text,p_details text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_profile public.profiles%rowtype; v_class uuid; v_id uuid;
begin
  if p_actor is null or p_role not in ('STUDENT','TEACHER','PARENT','DEPUTY','DIRECTOR') then raise exception 'INVALID_REQUEST'; end if;
  select * into v_profile from public.profiles where user_id=p_actor for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if not v_profile.onboarding_required and not (v_profile.is_active and v_profile.role='STUDENT'
    and v_profile.school_id=p_school and not exists(select 1 from public.class_memberships where student_id=p_actor))
  then raise exception 'ACCOUNT_ALREADY_ASSIGNED'; end if;
  if not exists(select 1 from public.schools where id=p_school) then raise exception 'SCHOOL_NOT_FOUND'; end if;
  if char_length(trim(p_name)) not between 2 and 160 or char_length(trim(p_details)) not between 1 and 240 then raise exception 'INVALID_REQUEST'; end if;
  if exists(select 1 from public.enrollment_requests where user_id=p_actor and status in ('PENDING','APPROVED')) then raise exception 'REQUEST_EXISTS'; end if;
  if p_role='STUDENT' then
    select id into v_class from public.classes where school_id=p_school and archived_at is null and join_code=trim(p_details) limit 1;
    if v_class is null then raise exception 'CLASS_CODE_INVALID'; end if;
  end if;
  insert into public.enrollment_requests(user_id,school_id,requested_role,full_name,details,class_id)
  values(p_actor,p_school,p_role,trim(p_name),case when p_role='STUDENT' then 'Сынып коды тексерілді' else trim(p_details) end,v_class)
  on conflict(user_id) do update set school_id=excluded.school_id,requested_role=excluded.requested_role,full_name=excluded.full_name,details=excluded.details,class_id=excluded.class_id,status='PENDING',submitted_at=now(),reviewed_at=null,reviewed_by=null,review_note=null
  returning id into v_id;
  update public.profiles set onboarding_required=true,is_active=false where user_id=p_actor;
  return v_id;
end;
$$;

create or replace function public.review_enrollment(p_actor uuid,p_request uuid,p_approve boolean,p_note text,p_child uuid default null,p_subject uuid default null)
returns void language plpgsql security invoker set search_path = '' as $$
declare v_admin public.profiles%rowtype; v_req public.enrollment_requests%rowtype; v_applicant public.profiles%rowtype;
begin
  select * into v_admin from public.profiles where user_id=p_actor for share;
  if not found or not v_admin.is_active or v_admin.onboarding_required or v_admin.role not in ('DIRECTOR','DEPUTY') then raise exception 'FORBIDDEN'; end if;
  select * into v_req from public.enrollment_requests where id=p_request for update;
  if not found or v_req.school_id<>v_admin.school_id or v_req.status<>'PENDING' or v_req.user_id=p_actor then raise exception 'FORBIDDEN'; end if;
  if v_req.requested_role in ('DIRECTOR','DEPUTY') and v_admin.role<>'DIRECTOR' then raise exception 'FORBIDDEN'; end if;
  select * into v_applicant from public.profiles where user_id=v_req.user_id for update;
  if not found or not v_applicant.onboarding_required or v_applicant.is_active then raise exception 'REQUEST_INVALID'; end if;
  if p_approve then
    if v_req.requested_role='STUDENT' and not exists(select 1 from public.classes where id=v_req.class_id and school_id=v_req.school_id and archived_at is null) then raise exception 'CLASS_CODE_INVALID'; end if;
    if v_req.requested_role='PARENT' and not exists(select 1 from public.profiles where user_id=p_child and school_id=v_req.school_id and role='STUDENT' and is_active and not onboarding_required) then raise exception 'CHILD_REQUIRED'; end if;
    if v_req.requested_role='TEACHER' and not exists(select 1 from public.subjects where id=p_subject and school_id=v_req.school_id and archived_at is null) then raise exception 'SUBJECT_REQUIRED'; end if;
    update public.profiles set school_id=v_req.school_id,role=v_req.requested_role,first_name=split_part(v_req.full_name,' ',1),
      last_name=coalesce(nullif(trim(substring(v_req.full_name from length(split_part(v_req.full_name,' ',1))+1)),''),'Пайдаланушы'),
      is_active=true,is_teacher_approved=(v_req.requested_role='TEACHER'),onboarding_required=false where user_id=v_req.user_id;
    if v_req.requested_role='STUDENT' then insert into public.class_memberships(class_id,student_id) values(v_req.class_id,v_req.user_id) on conflict do nothing; end if;
    if v_req.requested_role='PARENT' then insert into public.parent_links(parent_id,student_id,approved_at,approved_by,status) values(v_req.user_id,p_child,now(),p_actor,'APPROVED') on conflict do nothing; end if;
    if v_req.requested_role='TEACHER' then insert into public.teacher_subjects(teacher_id,subject_id) values(v_req.user_id,p_subject) on conflict do nothing; end if;
  end if;
  update public.enrollment_requests set status=case when p_approve then 'APPROVED' else 'REJECTED' end,
    reviewed_by=p_actor,reviewed_at=now(),review_note=left(coalesce(p_note,''),240) where id=p_request;
end;
$$;
revoke execute on function public.submit_enrollment(uuid,uuid,text,text,text) from public,anon,authenticated;
revoke execute on function public.review_enrollment(uuid,uuid,boolean,text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.submit_enrollment(uuid,uuid,text,text,text) to service_role;
grant execute on function public.review_enrollment(uuid,uuid,boolean,text,uuid,uuid) to service_role;

-- First director approval is reserved to the platform operator (service credential).
-- Existing schools cannot be claimed by a public registration.
create or replace function public.approve_first_director(p_request uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare v_req public.enrollment_requests%rowtype; v_profile public.profiles%rowtype;
begin
  select * into v_req from public.enrollment_requests where id=p_request for update;
  if not found or v_req.requested_role<>'DIRECTOR' or v_req.status<>'PENDING' then raise exception 'REQUEST_INVALID'; end if;
  perform 1 from public.schools where id=v_req.school_id for update;
  if not found or exists(select 1 from public.profiles where school_id=v_req.school_id and role='DIRECTOR') then raise exception 'DIRECTOR_ALREADY_EXISTS'; end if;
  select * into v_profile from public.profiles where user_id=v_req.user_id for update;
  if not found or not v_profile.onboarding_required or v_profile.is_active then raise exception 'REQUEST_INVALID'; end if;
  update public.profiles set school_id=v_req.school_id,role='DIRECTOR',first_name=split_part(v_req.full_name,' ',1),
      last_name=coalesce(nullif(trim(substring(v_req.full_name from length(split_part(v_req.full_name,' ',1))+1)),''),'Пайдаланушы'),
      is_active=true,is_teacher_approved=false,onboarding_required=false where user_id=v_req.user_id;
  update public.enrollment_requests set status='APPROVED',reviewed_at=now(),review_note='Platform operator approved initial director' where id=p_request;
end;
$$;
revoke execute on function public.approve_first_director(uuid) from public,anon,authenticated;
grant execute on function public.approve_first_director(uuid) to service_role;

-- Old direct RPCs must not bypass the new pending enrollment state.
create or replace function public.join_class_by_code(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_class_id uuid; v_school_id uuid;
begin
  if public."current_role"() is distinct from 'STUDENT' then raise exception 'FORBIDDEN'; end if;
  v_school_id:=public.current_school_id();
  if v_school_id is null then raise exception 'FORBIDDEN'; end if;
  select id into v_class_id from public.classes where join_code=p_code and school_id=v_school_id and archived_at is null;
  if v_class_id is null then raise exception 'CLASS_NOT_FOUND'; end if;
  insert into public.class_memberships(class_id,student_id) values(v_class_id,auth.uid()) on conflict do nothing;
  return v_class_id;
end;
$$;
create or replace function public.request_child_link(p_student_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_school_id uuid;
begin
  if public."current_role"() is distinct from 'PARENT' then raise exception 'FORBIDDEN'; end if;
  v_school_id:=public.current_school_id();
  if v_school_id is null or not exists(select 1 from public.profiles where user_id=p_student_id and school_id=v_school_id and role='STUDENT' and is_active and not onboarding_required) then raise exception 'FORBIDDEN'; end if;
  insert into public.parent_link_requests(school_id,parent_id,student_id) values(v_school_id,auth.uid(),p_student_id) returning id into v_id;
  return v_id;
end;
$$;
revoke execute on function public.join_class_by_code(text) from public,anon;
revoke execute on function public.request_child_link(uuid) from public,anon;
grant execute on function public.join_class_by_code(text) to authenticated;
grant execute on function public.request_child_link(uuid) to authenticated;

-- Additional restrictive policies retain existing role permissions but block cross-school access.
create policy enrollment_school_scope on public.attendance as restrictive for all to authenticated using (school_id=(select public.current_school_id())) with check (school_id=(select public.current_school_id()));
create policy enrollment_school_scope on public.lessons as restrictive for all to authenticated using (school_id=(select public.current_school_id())) with check (school_id=(select public.current_school_id()));
create policy enrollment_school_scope on public.parent_link_requests as restrictive for all to authenticated using (school_id=(select public.current_school_id())) with check (school_id=(select public.current_school_id()));
create policy enrollment_school_scope on public.parent_messages as restrictive for all to authenticated using (school_id=(select public.current_school_id())) with check (school_id=(select public.current_school_id()));
create policy enrollment_school_scope on public.teacher_materials as restrictive for all to authenticated using (school_id=(select public.current_school_id())) with check (school_id=(select public.current_school_id()));
create policy enrollment_school_scope on public.assignments as restrictive for all to authenticated using (school_id=(select public.current_school_id())) with check (school_id=(select public.current_school_id()));
create policy enrollment_school_scope on public.class_memberships as restrictive for all to authenticated using (exists(select 1 from public.classes r where r.id=class_memberships.class_id and r.school_id=(select public.current_school_id()))) with check (exists(select 1 from public.classes r where r.id=class_memberships.class_id and r.school_id=(select public.current_school_id())));
create policy enrollment_school_scope on public.teacher_classes as restrictive for all to authenticated using (exists(select 1 from public.classes r where r.id=teacher_classes.class_id and r.school_id=(select public.current_school_id()))) with check (exists(select 1 from public.classes r where r.id=teacher_classes.class_id and r.school_id=(select public.current_school_id())));
create policy enrollment_school_scope on public.teacher_subjects as restrictive for all to authenticated using (exists(select 1 from public.subjects r where r.id=teacher_subjects.subject_id and r.school_id=(select public.current_school_id()))) with check (exists(select 1 from public.subjects r where r.id=teacher_subjects.subject_id and r.school_id=(select public.current_school_id())));
create policy enrollment_school_scope on public.submissions as restrictive for all to authenticated using (exists(select 1 from public.assignments r where r.id=submissions.assignment_id and r.school_id=(select public.current_school_id()))) with check (exists(select 1 from public.assignments r where r.id=submissions.assignment_id and r.school_id=(select public.current_school_id())));
create policy enrollment_school_scope on public.student_quests as restrictive for all to authenticated using (exists(select 1 from public.school_quests r where r.id=student_quests.quest_id and r.school_id=(select public.current_school_id()))) with check (exists(select 1 from public.school_quests r where r.id=student_quests.quest_id and r.school_id=(select public.current_school_id())));
