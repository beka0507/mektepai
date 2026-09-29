-- Additive Parent System migration. Parent data is only visible through approved relationships.
alter table public.parent_links add column if not exists status text not null default 'APPROVED' check (status in ('PENDING','APPROVED','REJECTED'));
alter table public.parent_links add column if not exists requested_at timestamptz not null default now();

create table public.parent_link_requests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  parent_id uuid not null references public.profiles(user_id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','REJECTED')),
  reviewed_by uuid references public.profiles(user_id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(parent_id, student_id, status)
);
create table public.parent_notifications (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  parent_id uuid not null references public.profiles(user_id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'SCHOOL' check (category in ('GRADE','HOMEWORK','ATTENDANCE','SCHOOL','EVENT','FEEDBACK')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.parent_messages (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  parent_id uuid not null references public.profiles(user_id) on delete cascade,
  sender_id uuid not null references public.profiles(user_id) on delete cascade,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index parent_requests_owner_idx on public.parent_link_requests(parent_id,status);
create index parent_notifications_owner_idx on public.parent_notifications(parent_id,created_at desc);
create index parent_messages_owner_idx on public.parent_messages(parent_id,created_at desc);

alter table public.parent_link_requests enable row level security;
alter table public.parent_notifications enable row level security;
alter table public.parent_messages enable row level security;
create policy "parent sees own link requests" on public.parent_link_requests for select to authenticated using (parent_id = (select auth.uid()) or (select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.classes c where c.class_teacher_id = (select auth.uid()) and exists (select 1 from public.class_memberships cm where cm.class_id = c.id and cm.student_id = parent_link_requests.student_id)));
create policy "parent creates own link request" on public.parent_link_requests for insert to authenticated with check (parent_id = (select auth.uid()) and school_id = (select public.current_school_id()) and (select public.current_role()) = 'PARENT');
create policy "authorized staff reviews requests" on public.parent_link_requests for update to authenticated using ((select public.current_role()) in ('DEPUTY','DIRECTOR') or exists (select 1 from public.classes c where c.class_teacher_id = (select auth.uid()) and exists (select 1 from public.class_memberships cm where cm.class_id = c.id and cm.student_id = parent_link_requests.student_id))) with check (status in ('APPROVED','REJECTED'));
create policy "parent reads own notifications" on public.parent_notifications for select to authenticated using (parent_id = (select auth.uid()));
create policy "parent updates own notifications" on public.parent_notifications for update to authenticated using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy "parent reads own messages" on public.parent_messages for select to authenticated using (parent_id = (select auth.uid()) or sender_id = (select auth.uid()));
create policy "parent or staff creates messages" on public.parent_messages for insert to authenticated with check ((parent_id = (select auth.uid()) and (select public.current_role()) = 'PARENT') or sender_id = (select auth.uid()));

create function public.request_child_link(p_student_id uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$ declare v_id uuid; v_school_id uuid; begin
  if (select public.current_role()) <> 'PARENT' then raise exception 'FORBIDDEN'; end if;
  select school_id into v_school_id from public.profiles where user_id = auth.uid();
  insert into public.parent_link_requests(school_id,parent_id,student_id) values(v_school_id,auth.uid(),p_student_id) returning id into v_id;
  return v_id;
end; $$;
revoke all on function public.request_child_link(uuid) from public;
grant execute on function public.request_child_link(uuid) to authenticated;
