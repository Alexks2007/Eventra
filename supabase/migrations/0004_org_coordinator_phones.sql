-- ============================================================================
-- EVENTRA Migration 0004: Organisation Coordinator Contact Numbers
-- Adds optional individual contact_phone and is_demo_phone fields exclusively
-- for student coordinators in public.organisation_members, keeping faculty
-- advisor profiles separate from student coordinator contact details.
-- ============================================================================

alter table public.organisation_members
  add column if not exists contact_phone text,
  add column if not exists is_demo_phone boolean not null default false;
