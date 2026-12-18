# EVENTRA — Full-Stack Setup Guide (RSET)

EVENTRA connects to **Supabase** (PostgreSQL, Auth, Storage, and Row Level Security).

## 1. Environment Variables

Copy `.env.example` to `.env.local` in the project root and populate your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

> Without `.env.local` configured, EVENTRA displays a clear setup banner and keeps the Organisations and Venues directories readable while disabling database mutations rather than faking persistence.

## 2. Database Schema, RLS & Seed Data

Run the SQL files in your Supabase project's **SQL Editor** (or via Supabase CLI) in this order:

1. `supabase/migrations/0001_initial_schema.sql` — Tables, indexes, constraints, venue overlap prevention trigger, TeamUp capacity triggers, and server-side RPCs (`review_event_submission`, `register_for_event`, `respond_to_team_join_request`).
2. `supabase/migrations/0002_rls_policies.sql` — Row Level Security policies across all 12 tables and the `event-posters` storage bucket.
3. `supabase/seed.sql` — Seeds all 16 unified RSET organisations and 14 campus venues.

## 3. Demo Accounts (Optional Demonstration Seed)

Never store real passwords in source code. To test the full Coordinator → Faculty → Student end-to-end flow:

1. In **Supabase Dashboard → Authentication → Users**, create three users (choosing your own test passwords):
   - `student@rset.demo`
   - `coordinator@rset.demo`
   - `faculty@rset.demo`
2. Run `supabase/demo_setup.sql` in the SQL Editor. This assigns their server-side roles (`student`, `coordinator`, `faculty`), links the coordinator and faculty member to **Cyberblitz (CSE)**, and seeds published events, a pending faculty-review event, a registration, and a TeamUp squad.

## 4. Local Development & Verification

```bash
npm install
npm run dev
npm run build
npm run lint
```
