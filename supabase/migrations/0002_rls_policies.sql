-- EVENTRA Row Level Security (RLS) Policies & Storage Configuration

alter table public.profiles enable row level security;
alter table public.organisations enable row level security;
alter table public.organisation_members enable row level security;
alter table public.venues enable row level security;
alter table public.events enable row level security;
alter table public.event_approvals enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_join_requests enable row level security;
alter table public.registrations enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notifications enable row level security;

-- Helper: Check if current user is assigned coordinator/faculty for an org
create or replace function public.is_org_member(p_org_id uuid, p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organisation_members om
    join public.profiles p on p.id = om.profile_id
    where om.organisation_id = p_org_id
      and om.profile_id = auth.uid()
      and om.member_role = p_role
      and p.role = p_role
  );
$$;

-- ============================================================================
-- PROFILES
-- ============================================================================
create policy "Public can read basic profile names"
  on public.profiles for select
  using (true);

create policy "Users can update own non-role profile fields"
  on public.profiles for update
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- ============================================================================
-- ORGANISATIONS & VENUES (Public read)
-- ============================================================================
create policy "Anyone can view active organisations"
  on public.organisations for select
  using (true);

create policy "Anyone can view organisation leadership assignments"
  on public.organisation_members for select
  using (true);

create policy "Anyone can view venues"
  on public.venues for select
  using (true);

-- ============================================================================
-- EVENTS
-- ============================================================================
create policy "Public can view published or approved events"
  on public.events for select
  using (
    status in ('approved', 'published')
    or created_by = auth.uid()
    or public.is_org_member(organisation_id, 'coordinator')
    or public.is_org_member(organisation_id, 'faculty')
  );

create policy "Coordinators can create events for their assigned organisation"
  on public.events for insert
  with check (
    created_by = auth.uid()
    and public.is_org_member(organisation_id, 'coordinator')
    and status in ('draft', 'pending_approval')
  );

create policy "Coordinators can update their organisation's unpublished or active events"
  on public.events for update
  using (
    public.is_org_member(organisation_id, 'coordinator')
  )
  with check (
    public.is_org_member(organisation_id, 'coordinator')
    and status in ('draft', 'pending_approval', 'changes_requested', 'published', 'cancelled')
  );

-- ============================================================================
-- EVENT APPROVALS
-- ============================================================================
create policy "Org coordinators and faculty can view event approval history"
  on public.event_approvals for select
  using (
    exists (
      select 1 from public.events e
      where e.id = event_approvals.event_id
        and (
          public.is_org_member(e.organisation_id, 'coordinator')
          or public.is_org_member(e.organisation_id, 'faculty')
        )
    )
  );

-- ============================================================================
-- REGISTRATIONS & BOOKMARKS
-- ============================================================================
create policy "Students can view own registrations and coordinators can view org registrations"
  on public.registrations for select
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.events e
      where e.id = registrations.event_id
        and (
          public.is_org_member(e.organisation_id, 'coordinator')
          or public.is_org_member(e.organisation_id, 'faculty')
        )
    )
  );

create policy "Students can cancel own registrations"
  on public.registrations for update
  using (student_id = auth.uid())
  with check (student_id = auth.uid() and status = 'cancelled');

create policy "Students manage own bookmarks"
  on public.bookmarks for all
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- ============================================================================
-- TEAMUP (Teams, Members & Join Requests)
-- ============================================================================
create policy "Anyone can browse teams for published events"
  on public.teams for select
  using (true);

create policy "Authenticated students can create teams"
  on public.teams for insert
  with check (leader_id = auth.uid());

create policy "Team leader can update recruitment status or details"
  on public.teams for update
  using (leader_id = auth.uid())
  with check (leader_id = auth.uid());

create policy "Anyone can view team members"
  on public.team_members for select
  using (true);

create policy "Students can leave a team or leader can manage members"
  on public.team_members for delete
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.teams t
      where t.id = team_members.team_id and t.leader_id = auth.uid()
    )
  );

create policy "Students and team leaders can view relevant join requests"
  on public.team_join_requests for select
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.teams t
      where t.id = team_join_requests.team_id and t.leader_id = auth.uid()
    )
  );

create policy "Authenticated students can submit join requests"
  on public.team_join_requests for insert
  with check (student_id = auth.uid() and status = 'pending');

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================
create policy "Users can view own notifications"
  on public.notifications for select
  using (recipient_id = auth.uid());

create policy "Users can mark own notifications read"
  on public.notifications for update
  using (recipient_id = auth.uid())
  with check (recipient_id = auth.uid());

-- ============================================================================
-- SUPABASE STORAGE: Event Posters Bucket
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('event-posters', 'event-posters', true)
on conflict (id) do nothing;

create policy "Public can view event posters"
  on storage.objects for select
  using (bucket_id = 'event-posters');

create policy "Authenticated coordinators can upload event posters"
  on storage.objects for insert
  with check (
    bucket_id = 'event-posters'
    and auth.role() = 'authenticated'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'coordinator'
    )
  );
