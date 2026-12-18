-- EVENTRA Initial Database Schema
-- Normalized PostgreSQL schema for Rajagiri School of Engineering & Technology (RSET)

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'student' check (role in ('student', 'coordinator', 'faculty')),
  department text,
  semester text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- ============================================================================
-- 2. ORGANISATIONS (Unified directory: clubs, bodies & dept associations)
-- ============================================================================
create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  type text not null check (type in ('Club / Organization', 'Department Association')),
  department text,
  description text not null default '',
  logo_url text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.organisation_members (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null check (member_role in ('coordinator', 'faculty')),
  created_at timestamptz not null default now(),
  unique (organisation_id, profile_id, member_role)
);

create index if not exists idx_org_members_org on public.organisation_members(organisation_id);
create index if not exists idx_org_members_profile on public.organisation_members(profile_id);

-- ============================================================================
-- 3. VENUES
-- ============================================================================
create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  building text not null,
  venue_type text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 4. EVENTS & APPROVAL HISTORY
-- ============================================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  description text not null,
  organisation_id uuid not null references public.organisations(id) on delete restrict,
  category text not null check (
    category in (
      'Technical',
      'Cultural',
      'Sports',
      'Workshops',
      'Hackathons',
      'Competitions',
      'Seminars',
      'Other'
    )
  ),
  poster_url text,
  event_date date not null,
  start_time time not null,
  end_time time not null,
  registration_deadline timestamptz not null,
  venue_id uuid references public.venues(id) on delete restrict,
  custom_venue_name text,
  custom_venue_details text,
  registration_type text not null default 'individual' check (registration_type in ('individual', 'team')),
  max_participants integer not null check (max_participants > 0),
  min_team_size integer not null default 1 check (min_team_size >= 1),
  max_team_size integer not null default 1 check (max_team_size >= min_team_size),
  additional_instructions text,
  status text not null default 'draft' check (
    status in (
      'draft',
      'pending_approval',
      'changes_requested',
      'approved',
      'rejected',
      'published',
      'cancelled'
    )
  ),
  is_featured boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_valid_times check (end_time > start_time),
  constraint events_valid_venue check (
    venue_id is not null
    or (custom_venue_name is not null and length(trim(custom_venue_name)) > 0)
  )
);

create index if not exists idx_events_org on public.events(organisation_id);
create index if not exists idx_events_status_date on public.events(status, event_date);
create index if not exists idx_events_venue_date on public.events(venue_id, event_date);

create table if not exists public.event_approvals (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  decision text not null check (decision in ('approved', 'changes_requested', 'rejected')),
  feedback text,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_approvals_event on public.event_approvals(event_id, created_at desc);

-- ============================================================================
-- 5. TEAMS, TEAM MEMBERS & JOIN REQUESTS (TeamUp)
-- ============================================================================
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  leader_id uuid not null references public.profiles(id) on delete cascade,
  max_members integer not null check (max_members >= 2),
  preferred_skills text[] not null default '{}',
  description text not null default '',
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  unique (event_id, name)
);

create index if not exists idx_teams_event on public.teams(event_id);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('leader', 'member')),
  joined_at timestamptz not null default now(),
  unique (team_id, student_id)
);

create index if not exists idx_team_members_student on public.team_members(student_id);

create table if not exists public.team_join_requests (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  message text not null default '',
  skills text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  unique (team_id, student_id)
);

create index if not exists idx_join_requests_team on public.team_join_requests(team_id, status);

-- ============================================================================
-- 6. REGISTRATIONS & BOOKMARKS
-- ============================================================================
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  status text not null default 'registered' check (status in ('registered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_unique_active_registration
  on public.registrations(event_id, student_id)
  where status = 'registered';

create index if not exists idx_registrations_student on public.registrations(student_id);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, student_id)
);

-- ============================================================================
-- 7. NOTIFICATIONS
-- ============================================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient
  on public.notifications(recipient_id, is_read, created_at desc);

-- ============================================================================
-- 8. TRIGGERS & SERVER-SIDE WORKFLOW FUNCTIONS
-- ============================================================================

-- Updated timestamp trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists trg_registrations_updated_at on public.registrations;
create trigger trg_registrations_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

-- Automatically create student profile on auth signup (never trusting client role)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Student'), '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent overlapping bookings for the same registered campus venue
create or replace function public.check_venue_overlap()
returns trigger
language plpgsql
as $$
begin
  if new.venue_id is null or new.status in ('rejected', 'cancelled') then
    return new;
  end if;

  if exists (
    select 1
    from public.events e
    where e.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and e.venue_id = new.venue_id
      and e.event_date = new.event_date
      and e.status not in ('rejected', 'cancelled')
      and new.start_time < e.end_time
      and new.end_time > e.start_time
  ) then
    raise exception 'Venue booking conflict: this venue is already reserved during the selected date and time range.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_events_venue_overlap on public.events;
create trigger trg_events_venue_overlap
  before insert or update on public.events
  for each row execute function public.check_venue_overlap();

-- Enforce one team per student per event
create or replace function public.enforce_single_team_per_event()
returns trigger
language plpgsql
as $$
declare
  target_event_id uuid;
  team_cap integer;
  current_count integer;
begin
  select event_id, max_members into target_event_id, team_cap
  from public.teams
  where id = new.team_id;

  if exists (
    select 1
    from public.team_members tm
    join public.teams t on t.id = tm.team_id
    where t.event_id = target_event_id
      and tm.student_id = new.student_id
      and tm.team_id <> new.team_id
  ) then
    raise exception 'You are already a member of another team for this event.';
  end if;

  select count(*) into current_count
  from public.team_members
  where team_id = new.team_id;

  if current_count >= team_cap then
    raise exception 'This team is already full.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_single_team_per_event on public.team_members;
create trigger trg_single_team_per_event
  before insert on public.team_members
  for each row execute function public.enforce_single_team_per_event();

-- Automatically add team leader as first member & auto-close full teams
create or replace function public.handle_team_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.team_members (team_id, student_id, member_role)
  values (new.id, new.leader_id, 'leader')
  on conflict (team_id, student_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_team_created on public.teams;
create trigger trg_team_created
  after insert on public.teams
  for each row execute function public.handle_team_created();

create or replace function public.sync_team_open_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_team uuid := coalesce(new.team_id, old.team_id);
  cap integer;
  cnt integer;
begin
  select max_members into cap from public.teams where id = target_team;
  select count(*) into cnt from public.team_members where team_id = target_team;

  if cap is not null then
    update public.teams
    set is_open = (cnt < cap)
    where id = target_team and is_open = true and cnt >= cap;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_team_open_status on public.team_members;
create trigger trg_sync_team_open_status
  after insert or delete on public.team_members
  for each row execute function public.sync_team_open_status();

-- Server-side RPC: Faculty reviews event submission
create or replace function public.review_event_submission(
  p_event_id uuid,
  p_decision text,
  p_feedback text default null
)
returns public.events
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events;
  v_new_status text;
  v_notif_title text;
begin
  if p_decision not in ('approved', 'changes_requested', 'rejected') then
    raise exception 'Invalid faculty decision.';
  end if;

  select * into v_event from public.events where id = p_event_id;
  if not found then
    raise exception 'Event not found.';
  end if;

  if not exists (
    select 1
    from public.organisation_members om
    join public.profiles p on p.id = om.profile_id
    where om.organisation_id = v_event.organisation_id
      and om.profile_id = auth.uid()
      and om.member_role = 'faculty'
      and p.role = 'faculty'
  ) then
    raise exception 'Only the assigned faculty member for this organisation can review this event.';
  end if;

  if p_decision in ('changes_requested', 'rejected') and coalesce(length(trim(p_feedback)), 0) = 0 then
    raise exception 'Feedback is required when requesting changes or rejecting an event.';
  end if;

  v_new_status := case
    when p_decision = 'approved' then 'published'
    when p_decision = 'changes_requested' then 'changes_requested'
    else 'rejected'
  end;

  update public.events
  set status = v_new_status
  where id = p_event_id
  returning * into v_event;

  insert into public.event_approvals (event_id, reviewer_id, decision, feedback)
  values (p_event_id, auth.uid(), p_decision, p_feedback);

  v_notif_title := case
    when p_decision = 'approved' then 'Event approved & published'
    when p_decision = 'changes_requested' then 'Faculty requested event changes'
    else 'Event submission rejected'
  end;

  insert into public.notifications (recipient_id, type, title, body, link)
  values (
    v_event.created_by,
    'faculty_' || p_decision,
    v_notif_title,
    coalesce(p_feedback, v_event.title || ' has been approved and is now live for students.'),
    '/coordinator'
  );

  return v_event;
end;
$$;

-- Server-side RPC: Student registers for a published event
create or replace function public.register_for_event(
  p_event_id uuid,
  p_team_id uuid default null
)
returns public.registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events;
  v_active_count integer;
  v_reg public.registrations;
begin
  if auth.uid() is null then
    raise exception 'Authentication required to register.';
  end if;

  select * into v_event from public.events where id = p_event_id;
  if not found then
    raise exception 'Event not found.';
  end if;

  if v_event.status not in ('approved', 'published') then
    raise exception 'Registration is only available for published events.';
  end if;

  if now() > v_event.registration_deadline then
    raise exception 'The registration deadline for this event has passed.';
  end if;

  if exists (
    select 1 from public.registrations
    where event_id = p_event_id and student_id = auth.uid() and status = 'registered'
  ) then
    raise exception 'You are already registered for this event.';
  end if;

  select count(*) into v_active_count
  from public.registrations
  where event_id = p_event_id and status = 'registered';

  if v_active_count >= v_event.max_participants then
    raise exception 'This event has reached its participant limit.';
  end if;

  insert into public.registrations (event_id, student_id, team_id, status)
  values (p_event_id, auth.uid(), p_team_id, 'registered')
  returning * into v_reg;

  insert into public.notifications (recipient_id, type, title, body, link)
  values (
    auth.uid(),
    'registration_confirmed',
    'Registration confirmed',
    'You are registered for ' || v_event.title || '.',
    '/events/' || v_event.id
  );

  return v_reg;
end;
$$;

-- Server-side RPC: Team leader accepts or rejects a join request
create or replace function public.respond_to_team_join_request(
  p_request_id uuid,
  p_decision text
)
returns public.team_join_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.team_join_requests;
  v_team public.teams;
  v_notif_title text;
begin
  if p_decision not in ('accepted', 'rejected') then
    raise exception 'Invalid decision.';
  end if;

  select * into v_req from public.team_join_requests where id = p_request_id;
  if not found then
    raise exception 'Join request not found.';
  end if;

  select * into v_team from public.teams where id = v_req.team_id;
  if v_team.leader_id <> auth.uid() then
    raise exception 'Only the team leader can respond to join requests.';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'This join request has already been processed.';
  end if;

  if p_decision = 'accepted' then
    insert into public.team_members (team_id, student_id, member_role)
    values (v_req.team_id, v_req.student_id, 'member');
  end if;

  update public.team_join_requests
  set status = p_decision
  where id = p_request_id
  returning * into v_req;

  v_notif_title := case
    when p_decision = 'accepted' then 'Team join request accepted'
    else 'Team join request declined'
  end;

  insert into public.notifications (recipient_id, type, title, body, link)
  values (
    v_req.student_id,
    'team_request_' || p_decision,
    v_notif_title,
    'Your request to join ' || v_team.name || ' was ' || p_decision || '.',
    '/teamup'
  );

  return v_req;
end;
$$;
