create table if not exists public.flashcards (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  front text not null,
  back text not null,
  skill_tags text[] not null default '{}',
  example text not null default '',
  review_mode text not null default 'cloze' check (review_mode in ('cloze', 'translation', 'audio')),
  next_review date not null default current_date,
  interval_days integer not null default 1 check (interval_days > 0),
  ease_factor numeric(4, 2) not null default 2.50,
  review_count integer not null default 0 check (review_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.writing_attempts
  add column if not exists task_type text check (task_type in ('task1', 'task2')),
  add column if not exists predicted_score numeric(3, 1),
  add column if not exists provider text,
  add column if not exists model text,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.speaking_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  part integer not null check (part in (1, 2, 3)),
  topic text not null default '',
  prompts text[] not null default '{}',
  duration_sec integer not null check (duration_sec > 0),
  transcript text not null default '',
  rubric jsonb,
  predicted_score numeric(3, 1),
  provider text,
  model text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_request_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id text not null,
  skill text not null check (skill in ('W', 'S')),
  provider text not null default 'gemini',
  model text not null default '',
  status text not null check (status in ('started', 'success', 'error', 'rate_limited')),
  latency_ms integer,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists flashcards_user_next_review_idx
  on public.flashcards (user_id, next_review);

create index if not exists writing_attempts_user_created_idx
  on public.writing_attempts (user_id, created_at desc);

create index if not exists speaking_attempts_user_created_idx
  on public.speaking_attempts (user_id, created_at desc);

create index if not exists ai_request_logs_user_skill_created_idx
  on public.ai_request_logs (user_id, skill, created_at desc);

alter table public.flashcards enable row level security;
alter table public.speaking_attempts enable row level security;
alter table public.ai_request_logs enable row level security;

drop policy if exists "flashcards are private" on public.flashcards;
create policy "flashcards are private"
  on public.flashcards
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "speaking attempts are private" on public.speaking_attempts;
create policy "speaking attempts are private"
  on public.speaking_attempts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "ai request logs are private" on public.ai_request_logs;
create policy "ai request logs are private"
  on public.ai_request_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);;
