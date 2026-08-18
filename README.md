# PeakForm Coaching

A personal-trainer client management app: the trainer manages clients, workout
schedules, diet plans and membership access periods from `/admin`; each
client signs in at `/login` to view today's workout, diet plan, stats and
membership countdown on `/dashboard`.

## Stack

Next.js (App Router, TypeScript) · Supabase (Postgres + RLS) · Tailwind CSS ·
Lucide icons.

## Access model

- **Trainer** — normal Supabase Auth (email + password). RLS grants the
  `authenticated` role full access to all four tables.
- **Client** — logs in with a `client_id_code` + password (bcrypt-hashed,
  checked server-side). There is no Supabase Auth user for clients; instead
  the app issues its own signed session cookie (JWT via `jose`). Because of
  that, client-portal data access happens server-side with the Supabase
  **service role** key (bypasses RLS) only after the app verifies the
  session cookie and the client's access window itself.
- **Access gating** — `proxy.ts` (Next's middleware convention) re-checks the
  client's `access_start`/`access_end` against Supabase on every request to
  `/dashboard/*` and redirects to `/expired` the moment access lapses, even
  mid-session. `/admin/*` requires a valid Supabase Auth session and redirects
  to `/admin/login` otherwise.

## Setup

1. Create a Supabase project, then run `supabase/schema.sql` in the SQL
   editor. It creates the four tables, RLS policies, and a demo client
   (`DEMO001` / `demo1234`).
2. In Supabase Studio → Authentication, disable public sign-ups (single
   trainer, single account) and create the trainer's user manually
   (Authentication → Users → Add user).
3. Copy `.env.local.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Project
     Settings → API.
   - `SUPABASE_SERVICE_ROLE_KEY` — same page (server-only, never expose to
     the browser).
   - `SESSION_SECRET` — a random 32+ byte string, e.g. `openssl rand -base64 32`.
4. `npm install`
5. `npm run dev` and visit `http://localhost:3000`.

## Deploying

Deploy to Vercel and set the same four environment variables in the project
settings. No other configuration is required.
