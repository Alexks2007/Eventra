-- ============================================================================
-- EVENTRA Migration 0003: Event Contact Information
-- Adds explicit per-event coordinator/student contact fields without exposing
-- private account details from public.profiles.
-- Existing RLS policies on public.events remain intact: unapproved events
-- remain hidden from public SELECT queries until approved or published.
-- ============================================================================

alter table public.events
  add column if not exists contact_person_name text,
  add column if not exists contact_phone text,
  add column if not exists is_demo_contact boolean not null default false;
