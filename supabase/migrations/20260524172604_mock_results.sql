create table if not exists public.mock_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  completed_at date not null default current_date,
  scores jsonb not null,
  weaknesses text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists mock_results_user_completed_idx
  on public.mock_results (user_id, completed_at desc);

alter table public.mock_results enable row level security;

drop policy if exists "mock results are private" on public.mock_results;
create policy "mock results are private"
  on public.mock_results
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);;
