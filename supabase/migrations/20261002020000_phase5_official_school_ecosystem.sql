-- Phase 5C additive migration: Official School Ecosystem Database Foundation
-- Creates missing tables for school ecosystem modules:
-- 1. clubs & club_memberships
-- 2. lost_found_items
-- 3. school_exchange_items
-- 4. anonymous_questions
-- 5. school_ideas
-- 6. facility_reports
-- 7. map_floors & map_pois
-- 8. school_quests & student_quests

-- 1. Clubs & Club Memberships
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  description text not null default '',
  leader_profile_id uuid references public.profiles(user_id) on delete set null,
  room_id uuid references public.rooms(id) on delete set null,
  schedule_text text not null default '',
  capacity integer check (capacity is null or capacity > 0),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, name)
);

create table if not exists public.club_memberships (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  status text not null default 'ACTIVE' check (status in ('PENDING', 'ACTIVE', 'LEFT', 'REJECTED')),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (club_id, student_id)
);

create index if not exists idx_clubs_school_status on public.clubs(school_id, status);
create index if not exists idx_club_memberships_club on public.club_memberships(club_id, status);
create index if not exists idx_club_memberships_student on public.club_memberships(student_id);

-- 2. Lost & Found Items
create table if not exists public.lost_found_items (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'OTHER' check (category in ('CLOTHING', 'ELECTRONICS', 'BOOKS', 'STATIONERY', 'KEYS', 'ACCESSORIES', 'OTHER')),
  location text not null default '',
  reported_at timestamptz not null default now(),
  image_url text,
  status text not null default 'OPEN' check (status in ('OPEN', 'CLAIMED', 'RETURNED', 'ARCHIVED')),
  reported_by uuid not null references public.profiles(user_id) on delete cascade,
  moderated_by uuid references public.profiles(user_id) on delete set null,
  moderation_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lost_found_school_status on public.lost_found_items(school_id, status, category);
create index if not exists idx_lost_found_reported_by on public.lost_found_items(reported_by);

-- 3. School Exchange (No money, only GIVE_AWAY or EXCHANGE)
create table if not exists public.school_exchange_items (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  owner_profile_id uuid not null references public.profiles(user_id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'OTHER' check (category in ('UNIFORM', 'BOOKS', 'STATIONERY', 'SPORTS', 'ELECTRONICS', 'OTHER')),
  condition text not null default 'GOOD' check (condition in ('NEW', 'LIKE_NEW', 'GOOD', 'FAIR')),
  exchange_type text not null default 'GIVE_AWAY' check (exchange_type in ('GIVE_AWAY', 'EXCHANGE')),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'RESERVED', 'COMPLETED', 'ARCHIVED')),
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_exchange_school_status on public.school_exchange_items(school_id, status, category);
create index if not exists idx_exchange_owner on public.school_exchange_items(owner_profile_id);

-- 4. Anonymous Questions (Traceable internally, shielded from public/unauthorized view)
create table if not exists public.anonymous_questions (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  submitted_by uuid references public.profiles(user_id) on delete set null,
  question text not null,
  status text not null default 'NEW' check (status in ('NEW', 'IN_REVIEW', 'ANSWERED', 'ARCHIVED')),
  answer text,
  answered_by uuid references public.profiles(user_id) on delete set null,
  answered_at timestamptz,
  visibility text not null default 'PRIVATE' check (visibility in ('PRIVATE', 'PUBLIC')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_anon_questions_school on public.anonymous_questions(school_id, status, visibility);
create index if not exists idx_anon_questions_submitted on public.anonymous_questions(submitted_by);

-- 5. School Ideas (Suggestion box, no voting)
create table if not exists public.school_ideas (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  author_profile_id uuid references public.profiles(user_id) on delete set null,
  title text not null,
  description text not null default '',
  category text not null default 'GENERAL' check (category in ('ACADEMIC', 'FACILITY', 'FOOD', 'EVENTS', 'TECHNOLOGY', 'GENERAL')),
  status text not null default 'NEW' check (status in ('NEW', 'IN_REVIEW', 'APPROVED', 'IMPLEMENTED', 'REJECTED')),
  admin_note text,
  reviewed_by uuid references public.profiles(user_id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_school_ideas_school on public.school_ideas(school_id, status, category);
create index if not exists idx_school_ideas_author on public.school_ideas(author_profile_id);

-- 6. Facility Reports (Equipment and maintenance reports)
create table if not exists public.facility_reports (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  reporter_profile_id uuid not null references public.profiles(user_id) on delete cascade,
  room_id uuid references public.rooms(id) on delete set null,
  title text not null,
  description text not null default '',
  category text not null default 'HARDWARE' check (category in ('FURNITURE', 'ELECTRICAL', 'PLUMBING', 'HARDWARE', 'SOFTWARE', 'CLEANLINESS', 'SAFETY', 'OTHER')),
  priority text not null default 'MEDIUM' check (priority in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  status text not null default 'OPEN' check (status in ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
  assigned_to uuid references public.profiles(user_id) on delete set null,
  resolution_note text,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_facility_reports_school on public.facility_reports(school_id, status, priority);
create index if not exists idx_facility_reports_reporter on public.facility_reports(reporter_profile_id);
create index if not exists idx_facility_reports_assigned on public.facility_reports(assigned_to);

-- 7. School Map Floors & POIs
create table if not exists public.map_floors (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  floor_number integer not null,
  map_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, floor_number)
);

create table if not exists public.map_pois (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  floor_id uuid not null references public.map_floors(id) on delete cascade,
  name text not null,
  code text,
  type text not null default 'CLASSROOM' check (type in ('CLASSROOM', 'LAB', 'LIBRARY', 'CAFETERIA', 'MEDICAL', 'GYM', 'ADMINISTRATION', 'RESTROOM', 'ENTRANCE', 'OTHER')),
  x numeric(6,2) not null,
  y numeric(6,2) not null,
  width numeric(6,2),
  height numeric(6,2),
  room_id uuid references public.rooms(id) on delete set null,
  responsible_profile_id uuid references public.profiles(user_id) on delete set null,
  equipment jsonb not null default '[]'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_map_floors_school on public.map_floors(school_id, floor_number);
create index if not exists idx_map_pois_floor on public.map_pois(floor_id, type);
create index if not exists idx_map_pois_school on public.map_pois(school_id);

-- 8. School Quests & Student Quests (Onboarding & exploration)
create table if not exists public.school_quests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  title text not null,
  description text not null default '',
  type text not null default 'EXPLORE' check (type in ('EXPLORE', 'MEET', 'ACADEMIC', 'COMMUNITY')),
  target_poi_id uuid references public.map_pois(id) on delete set null,
  order_index integer not null default 0,
  badge_key text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_quests (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null references public.school_quests(id) on delete cascade,
  student_profile_id uuid not null references public.profiles(user_id) on delete cascade,
  status text not null default 'AVAILABLE' check (status in ('LOCKED', 'AVAILABLE', 'COMPLETED')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (quest_id, student_profile_id)
);

create index if not exists idx_quests_school_active on public.school_quests(school_id, is_active, order_index);
create index if not exists idx_student_quests_student on public.student_quests(student_profile_id, status);

-- Enable RLS across all new tables
alter table public.clubs enable row level security;
alter table public.club_memberships enable row level security;
alter table public.lost_found_items enable row level security;
alter table public.school_exchange_items enable row level security;
alter table public.anonymous_questions enable row level security;
alter table public.school_ideas enable row level security;
alter table public.facility_reports enable row level security;
alter table public.map_floors enable row level security;
alter table public.map_pois enable row level security;
alter table public.school_quests enable row level security;
alter table public.student_quests enable row level security;

-- RLS Policies: Clubs
create policy "school members read clubs" on public.clubs
  for select to authenticated
  using (school_id = (select public.current_school_id()));

create policy "admins and leaders manage clubs" on public.clubs
  for all to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
      or leader_profile_id = (select auth.uid())
    )
  )
  with check (
    school_id = (select public.current_school_id())
    and (
      (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
      or leader_profile_id = (select auth.uid())
    )
  );

-- RLS Policies: Club Memberships
create policy "members or leaders read memberships" on public.club_memberships
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or exists (
      select 1 from public.clubs c
      where c.id = club_id
        and c.school_id = (select public.current_school_id())
        and (
          c.leader_profile_id = (select auth.uid())
          or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
        )
    )
  );

create policy "students apply for club membership" on public.club_memberships
  for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and (select public.current_role()) = 'STUDENT'
    and exists (
      select 1 from public.clubs c
      where c.id = club_id
        and c.school_id = (select public.current_school_id())
        and c.status = 'ACTIVE'
    )
  );

create policy "students or leaders update membership" on public.club_memberships
  for update to authenticated
  using (
    student_id = (select auth.uid())
    or exists (
      select 1 from public.clubs c
      where c.id = club_id
        and c.school_id = (select public.current_school_id())
        and (
          c.leader_profile_id = (select auth.uid())
          or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
        )
    )
  )
  with check (
    student_id = (select auth.uid())
    or exists (
      select 1 from public.clubs c
      where c.id = club_id
        and c.school_id = (select public.current_school_id())
        and (
          c.leader_profile_id = (select auth.uid())
          or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
        )
    )
  );

create policy "students or leaders delete membership" on public.club_memberships
  for delete to authenticated
  using (
    student_id = (select auth.uid())
    or exists (
      select 1 from public.clubs c
      where c.id = club_id
        and c.school_id = (select public.current_school_id())
        and (
          c.leader_profile_id = (select auth.uid())
          or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
        )
    )
  );

-- RLS Policies: Lost & Found Items
create policy "school members read lost and found" on public.lost_found_items
  for select to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      status in ('OPEN', 'CLAIMED', 'RETURNED')
      or reported_by = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

create policy "school members report lost and found" on public.lost_found_items
  for insert to authenticated
  with check (
    school_id = (select public.current_school_id())
    and reported_by = (select auth.uid())
  );

create policy "reporters or admins update lost and found" on public.lost_found_items
  for update to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      reported_by = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  )
  with check (
    school_id = (select public.current_school_id())
    and (
      reported_by = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

-- RLS Policies: School Exchange Items
create policy "school members read exchange items" on public.school_exchange_items
  for select to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      status in ('ACTIVE', 'RESERVED')
      or owner_profile_id = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

create policy "school members create exchange item" on public.school_exchange_items
  for insert to authenticated
  with check (
    school_id = (select public.current_school_id())
    and owner_profile_id = (select auth.uid())
  );

create policy "owners or admins update exchange item" on public.school_exchange_items
  for update to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      owner_profile_id = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  )
  with check (
    school_id = (select public.current_school_id())
    and (
      owner_profile_id = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

create policy "owners or admins delete exchange item" on public.school_exchange_items
  for delete to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      owner_profile_id = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

-- RLS Policies: Anonymous Questions
create policy "users read answered public or own questions" on public.anonymous_questions
  for select to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      (visibility = 'PUBLIC' and status = 'ANSWERED')
      or submitted_by = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

create policy "school members ask questions" on public.anonymous_questions
  for insert to authenticated
  with check (
    school_id = (select public.current_school_id())
    and (submitted_by = (select auth.uid()) or submitted_by is null)
  );

create policy "admins answer questions" on public.anonymous_questions
  for update to authenticated
  using (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  )
  with check (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  );

-- RLS Policies: School Ideas
create policy "users read approved or own ideas" on public.school_ideas
  for select to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      status in ('APPROVED', 'IMPLEMENTED')
      or author_profile_id = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

create policy "school members submit ideas" on public.school_ideas
  for insert to authenticated
  with check (
    school_id = (select public.current_school_id())
    and (author_profile_id = (select auth.uid()) or author_profile_id is null)
  );

create policy "admins review ideas" on public.school_ideas
  for update to authenticated
  using (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  )
  with check (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  );

-- RLS Policies: Facility Reports
create policy "reporters or staff read facility reports" on public.facility_reports
  for select to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      reporter_profile_id = (select auth.uid())
      or assigned_to = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

create policy "school members submit facility report" on public.facility_reports
  for insert to authenticated
  with check (
    school_id = (select public.current_school_id())
    and reporter_profile_id = (select auth.uid())
  );

create policy "assigned staff or admins update facility report" on public.facility_reports
  for update to authenticated
  using (
    school_id = (select public.current_school_id())
    and (
      assigned_to = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  )
  with check (
    school_id = (select public.current_school_id())
    and (
      assigned_to = (select auth.uid())
      or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    )
  );

-- RLS Policies: Map Floors
create policy "school members read map floors" on public.map_floors
  for select to authenticated
  using (school_id = (select public.current_school_id()));

create policy "admins manage map floors" on public.map_floors
  for all to authenticated
  using (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  )
  with check (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  );

-- RLS Policies: Map POIs
create policy "school members read map pois" on public.map_pois
  for select to authenticated
  using (school_id = (select public.current_school_id()));

create policy "admins manage map pois" on public.map_pois
  for all to authenticated
  using (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  )
  with check (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  );

-- RLS Policies: School Quests
create policy "school members read active quests" on public.school_quests
  for select to authenticated
  using (
    school_id = (select public.current_school_id())
    and (is_active = true or (select public.current_role()) in ('DEPUTY', 'DIRECTOR'))
  );

create policy "admins manage quests" on public.school_quests
  for all to authenticated
  using (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  )
  with check (
    school_id = (select public.current_school_id())
    and (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
  );

-- RLS Policies: Student Quests
create policy "students, parents or admins read student quests" on public.student_quests
  for select to authenticated
  using (
    student_profile_id = (select auth.uid())
    or (select public.current_role()) in ('DEPUTY', 'DIRECTOR')
    or exists (
      select 1 from public.parent_links p
      where p.student_id = student_profile_id
        and p.parent_id = (select auth.uid())
        and p.approved_at is not null
    )
  );

create policy "students start own quest" on public.student_quests
  for insert to authenticated
  with check (
    student_profile_id = (select auth.uid())
    and (select public.current_role()) = 'STUDENT'
    and exists (
      select 1 from public.school_quests sq
      where sq.id = quest_id
        and sq.school_id = (select public.current_school_id())
        and sq.is_active = true
    )
  );

create policy "students update own quest status" on public.student_quests
  for update to authenticated
  using (student_profile_id = (select auth.uid()))
  with check (student_profile_id = (select auth.uid()));

