-- EVENTRA Demo Workflow Setup Script
-- 1. First create three users in Supabase Dashboard -> Authentication -> Users
--    (e.g., student@rset.demo, coordinator@rset.demo, faculty@rset.demo)
-- 2. Replace the emails below if different, then run this script in the SQL Editor.

do $$
declare
  v_student_id uuid;
  v_coord_id uuid;
  v_faculty_id uuid;
  v_acm_id uuid;
  v_cyberblitz_id uuid;
  v_iedc_id uuid;
  v_pravahaa_id uuid;
  v_gallery_id uuid;
  v_multimedia_id uuid;
  v_amphi_id uuid;
  v_lh2_id uuid;
  v_event_hack uuid;
  v_event_ctf uuid;
  v_event_workshop uuid;
  v_event_dance uuid;
  v_event_pending uuid;
  v_team_id uuid;
begin
  select id into v_student_id from auth.users where email = 'student@rset.demo' limit 1;
  select id into v_coord_id from auth.users where email = 'coordinator@rset.demo' limit 1;
  select id into v_faculty_id from auth.users where email = 'faculty@rset.demo' limit 1;

  if v_student_id is null or v_coord_id is null or v_faculty_id is null then
    raise notice 'Create the three demo Auth users first (student@rset.demo, coordinator@rset.demo, faculty@rset.demo), then re-run.';
    return;
  end if;

  -- Assign verified server roles
  update public.profiles set full_name = 'Aarav Menon', role = 'student', department = 'CSE', semester = 'S6' where id = v_student_id;
  update public.profiles set full_name = 'Nandini Nair', role = 'coordinator', department = 'CSE', semester = 'S8' where id = v_coord_id;
  update public.profiles set full_name = 'Dr. Rajeshwari Menon', role = 'faculty', department = 'CSE' where id = v_faculty_id;

  select id into v_acm_id from public.organisations where slug = 'acm';
  select id into v_cyberblitz_id from public.organisations where slug = 'cyberblitz';
  select id into v_iedc_id from public.organisations where slug = 'iedc';
  select id into v_pravahaa_id from public.organisations where slug = 'pravahaa-dance-club';

  select id into v_gallery_id from public.venues where slug = 'gallery-hall';
  select id into v_multimedia_id from public.venues where slug = 'multimedia-hall';
  select id into v_amphi_id from public.venues where slug = 'amphitheatre';
  select id into v_lh2_id from public.venues where slug = 'lecture-hall-2';

  -- Link coordinator & faculty to Cyberblitz (CSE)
  insert into public.organisation_members (organisation_id, profile_id, member_role, contact_phone, is_demo_phone)
  values
    (v_cyberblitz_id, v_coord_id, 'coordinator', '+91 00000 00107', true),
    (v_cyberblitz_id, v_faculty_id, 'faculty', null, false)
  on conflict do nothing;

  -- Published Team-Based Hackathon
  insert into public.events (
    title, description, organisation_id, category, event_date, start_time, end_time,
    registration_deadline, venue_id, registration_type, max_participants, min_team_size, max_team_size,
    additional_instructions, contact_person_name, contact_phone, is_demo_contact, status, is_featured, created_by
  ) values (
    'HackHorizon ''27: 24-Hour Campus Buildathon',
    'Flagship 24-hour product engineering marathon across AI systems, campus tooling, and sustainability.',
    v_cyberblitz_id, 'Hackathons', current_date + 14, '09:00', '21:00',
    now() + interval '12 days', v_gallery_id, 'team', 120, 2, 4,
    'Bring college ID cards and chargers. Problem statements unlock at 09:30 AM.',
    'Nandini Nair', '+91 00000 00026', true,
    'published', true, v_coord_id
  ) returning id into v_event_hack;

  -- Published Technical CTF
  insert into public.events (
    title, description, organisation_id, category, event_date, start_time, end_time,
    registration_deadline, venue_id, registration_type, max_participants, min_team_size, max_team_size,
    contact_person_name, contact_phone, is_demo_contact, status, created_by
  ) values (
    'ZeroDay CTF: Cybersecurity Championship',
    'Jeopardy-style security challenge covering web exploitation, reverse engineering, and cryptography.',
    v_acm_id, 'Technical', current_date + 21, '09:30', '16:30',
    now() + interval '19 days', v_multimedia_id, 'team', 90, 1, 3,
    'Sneha Thomas', '+91 00000 00008', true,
    'published', v_coord_id
  ) returning id into v_event_ctf;

  -- Published Individual Workshop
  insert into public.events (
    title, description, organisation_id, category, event_date, start_time, end_time,
    registration_deadline, venue_id, registration_type, max_participants, min_team_size, max_team_size,
    contact_person_name, contact_phone, is_demo_contact, status, created_by
  ) values (
    'Distributed Systems & Go Microservices Lab',
    'Hands-on session covering gRPC APIs, container observability, and resilience patterns.',
    v_iedc_id, 'Workshops', current_date + 7, '14:00', '17:00',
    now() + interval '5 days', v_lh2_id, 'individual', 60, 1, 1,
    'Rohan Varma', '+91 00000 00002', true,
    'published', v_coord_id
  ) returning id into v_event_workshop;

  -- Published Cultural Showcase
  insert into public.events (
    title, description, organisation_id, category, event_date, start_time, end_time,
    registration_deadline, venue_id, registration_type, max_participants, min_team_size, max_team_size,
    contact_person_name, contact_phone, is_demo_contact, status, created_by
  ) values (
    'Pravaaha Choreography & Rhythm Showcase',
    'Open-air evening dance and live stage showcase celebrating student performers.',
    v_pravahaa_id, 'Cultural', current_date + 10, '17:30', '20:30',
    now() + interval '9 days', v_amphi_id, 'team', 150, 4, 12,
    'Riya Joseph', '+91 00000 00013', true,
    'published', v_coord_id
  ) returning id into v_event_dance;

  -- Pending Approval Demo Event (for Faculty Review workflow)
  insert into public.events (
    title, description, organisation_id, category, event_date, start_time, end_time,
    registration_deadline, venue_id, registration_type, max_participants, min_team_size, max_team_size,
    additional_instructions, contact_person_name, contact_phone, is_demo_contact, status, created_by
  ) values (
    'Applied Systems Design Sprint',
    'Half-day architecture teardown and prototyping sprint pending faculty sign-off.',
    v_cyberblitz_id, 'Competitions', current_date + 28, '10:00', '15:00',
    now() + interval '25 days', v_lh2_id, 'team', 80, 2, 3,
    'Requires lab projection setup.',
    'Nandini Nair', '+91 00000 00027', true,
    'pending_approval', v_coord_id
  ) returning id into v_event_pending;

  -- Sample approval record
  insert into public.event_approvals (event_id, reviewer_id, decision, feedback)
  values (v_event_hack, v_faculty_id, 'approved', 'Venue and team guidelines verified.');

  -- Sample Team on HackHorizon
  insert into public.teams (event_id, name, leader_id, max_members, preferred_skills, description, is_open)
  values (
    v_event_hack,
    'Team VoidLoop',
    v_student_id,
    4,
    array['UI/UX Design', 'Machine Learning', 'Pitching'],
    'Building a campus transit & energy telemetry copilot. React + FastAPI base ready.',
    true
  ) returning id into v_team_id;

  -- Sample Student Registration
  insert into public.registrations (event_id, student_id, team_id, status)
  values (v_event_hack, v_student_id, v_team_id, 'registered')
  on conflict do nothing;

  raise notice 'EVENTRA demo data initialized successfully.';
end;
$$;
