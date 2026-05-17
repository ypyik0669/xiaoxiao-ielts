create table if not exists public.private_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  learner_name text not null default '她',
  current_band numeric(3, 2) not null default 5.25,
  target_band numeric(3, 2) not null default 6.75,
  exam_date date not null default date '2026-08-01',
  daytime_block text not null default '09:00-18:30',
  evening_block text not null default '21:00-22:45',
  sleep_time text not null default '23:00',
  weak_skills text[] not null default array['L', 'R', 'W', 'S'],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null,
  done_task_ids bigint[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, study_date)
);

create table if not exists public.error_logs (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  skill text not null check (skill in ('L', 'R', 'W', 'S')),
  tag text not null,
  description text not null,
  resolved boolean not null default false,
  created_at date not null default current_date
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill text not null,
  duration_min integer not null check (duration_min > 0),
  xp_earned integer not null default 0,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.writing_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  draft1 text not null,
  draft2 text,
  rubric jsonb,
  created_at timestamptz not null default now()
);

alter table public.private_profiles enable row level security;
alter table public.daily_progress enable row level security;
alter table public.error_logs enable row level security;
alter table public.study_sessions enable row level security;
alter table public.writing_attempts enable row level security;

create policy "profiles are private"
  on public.private_profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "daily progress is private"
  on public.daily_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "error logs are private"
  on public.error_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "study sessions are private"
  on public.study_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "writing attempts are private"
  on public.writing_attempts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
