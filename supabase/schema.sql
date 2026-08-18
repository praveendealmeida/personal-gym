-- Personal Trainer App — Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
--
-- Auth model:
--   - The TRAINER authenticates with normal Supabase Auth (email + password).
--     Create the trainer's account in Supabase Studio > Authentication > Users
--     (disable public sign-ups in Auth settings — this app has exactly one trainer).
--   - CLIENTS do NOT use Supabase Auth. They log in with a client_id_code + PIN
--     that the app verifies against `clients.password_hash` (bcrypt) on the
--     server, then issues its own signed session cookie. Because of this, RLS
--     below only grants access to the `authenticated` role (the trainer); all
--     client-portal reads/writes happen server-side with the service_role key,
--     which bypasses RLS, after the app has verified the client's session and
--     active access window itself.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  client_id_code text unique not null,
  full_name text not null,
  email text,
  password_hash text not null,
  access_start date not null default current_date,
  access_end date not null,
  created_at timestamptz not null default now()
);

create table if not exists personal_stats (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients (id) on delete cascade,
  weight_kg numeric(5, 2),
  body_fat_pct numeric(4, 1),
  notes text,
  recorded_at timestamptz not null default now()
);

-- exercises: jsonb array of
--   { "name": string, "sets": number, "reps": string, "rest": string,
--     "video_url": string | null, "completed": boolean }
create table if not exists workout_schedules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients (id) on delete cascade,
  date date not null,
  title text not null,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (client_id, date)
);

-- meals: jsonb array of
--   { "time": string, "name": string, "items": string[],
--     "calories": number, "protein": number, "carbs": number, "fats": number }
create table if not exists diet_plans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients (id) on delete cascade,
  date date not null,
  meals jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (client_id, date)
);

create index if not exists personal_stats_client_recorded_idx
  on personal_stats (client_id, recorded_at desc);
create index if not exists workout_schedules_client_date_idx
  on workout_schedules (client_id, date desc);
create index if not exists diet_plans_client_date_idx
  on diet_plans (client_id, date desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table clients enable row level security;
alter table personal_stats enable row level security;
alter table workout_schedules enable row level security;
alter table diet_plans enable row level security;

-- Trainer (Supabase Auth "authenticated" role) has full access to everything.
-- anon has no policies at all, so PostgREST/anon access is denied by default.
-- service_role always bypasses RLS (used by the client portal server-side).

create policy "trainer full access - clients"
  on clients for all
  to authenticated
  using (true)
  with check (true);

create policy "trainer full access - personal_stats"
  on personal_stats for all
  to authenticated
  using (true)
  with check (true);

create policy "trainer full access - workout_schedules"
  on workout_schedules for all
  to authenticated
  using (true)
  with check (true);

create policy "trainer full access - diet_plans"
  on diet_plans for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Sample data (safe to skip in production)
-- Demo client login: code "DEMO001", password "demo1234"
-- ---------------------------------------------------------------------------

insert into clients (client_id_code, full_name, email, password_hash, access_start, access_end)
values (
  'DEMO001',
  'Alex Johnson',
  'alex@example.com',
  '$2b$10$3r8X0/412leLk8iTVWap2OznUeDG4PXtQd5VyEvBl2nmzlriheDW.',
  current_date - 5,
  current_date + 25
)
on conflict (client_id_code) do nothing;

insert into personal_stats (client_id, weight_kg, body_fat_pct, notes, recorded_at)
select id, 82.4, 18.5, 'Starting point after first assessment.', now() - interval '5 days'
from clients where client_id_code = 'DEMO001'
on conflict do nothing;

insert into personal_stats (client_id, weight_kg, body_fat_pct, notes, recorded_at)
select id, 81.1, 17.9, 'Good progress, energy levels up.', now() - interval '1 day'
from clients where client_id_code = 'DEMO001'
on conflict do nothing;

insert into workout_schedules (client_id, date, title, exercises)
select
  id,
  current_date,
  'Push Day — Chest & Triceps',
  '[
    {"name": "Barbell Bench Press", "sets": 4, "reps": "8-10", "rest": "90s", "video_url": "https://www.youtube.com/watch?v=rT7DgCr-3pg", "completed": false},
    {"name": "Incline Dumbbell Press", "sets": 3, "reps": "10-12", "rest": "75s", "video_url": null, "completed": false},
    {"name": "Cable Fly", "sets": 3, "reps": "12-15", "rest": "60s", "video_url": null, "completed": false},
    {"name": "Triceps Rope Pushdown", "sets": 3, "reps": "12-15", "rest": "60s", "video_url": null, "completed": false}
  ]'::jsonb
from clients where client_id_code = 'DEMO001'
on conflict (client_id, date) do nothing;

insert into diet_plans (client_id, date, meals)
select
  id,
  current_date,
  '[
    {"time": "07:30", "name": "Breakfast", "items": ["4 egg whites + 2 whole eggs", "60g oats", "1 banana"], "calories": 520, "protein": 34, "carbs": 65, "fats": 12},
    {"time": "12:30", "name": "Lunch", "items": ["200g chicken breast", "150g rice", "mixed vegetables"], "calories": 650, "protein": 52, "carbs": 70, "fats": 10},
    {"time": "16:00", "name": "Snack", "items": ["Whey protein shake", "1 apple"], "calories": 260, "protein": 28, "carbs": 30, "fats": 3},
    {"time": "19:30", "name": "Dinner", "items": ["200g salmon", "200g sweet potato", "asparagus"], "calories": 610, "protein": 45, "carbs": 55, "fats": 20}
  ]'::jsonb
from clients where client_id_code = 'DEMO001'
on conflict (client_id, date) do nothing;
