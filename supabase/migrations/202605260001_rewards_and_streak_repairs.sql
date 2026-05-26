create table if not exists public.cash_reward_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  milestone_day integer not null check (milestone_day > 0),
  amount_yuan integer not null check (amount_yuan > 0),
  study_date date not null,
  request_id text not null,
  claimed_at timestamptz not null default now(),
  unique (user_id, milestone_day),
  unique (user_id, request_id)
);

create table if not exists public.streak_repairs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  missed_date date not null,
  repaired_at date not null,
  score integer not null check (score between 0 and 100),
  request_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, missed_date),
  unique (user_id, request_id),
  check (repaired_at = missed_date + 1)
);

alter table public.cash_reward_claims enable row level security;
alter table public.streak_repairs enable row level security;

drop policy if exists "cash reward claims are readable by owner" on public.cash_reward_claims;
create policy "cash reward claims are readable by owner"
  on public.cash_reward_claims
  for select
  using ((select auth.uid()) = user_id);

drop policy if exists "streak repairs are readable by owner" on public.streak_repairs;
create policy "streak repairs are readable by owner"
  on public.streak_repairs
  for select
  using ((select auth.uid()) = user_id);

revoke all on public.cash_reward_claims from anon, authenticated;
revoke all on public.streak_repairs from anon, authenticated;
grant select on public.cash_reward_claims to authenticated;
grant select on public.streak_repairs to authenticated;

drop function if exists public.get_learning_stats(uuid, date);

create or replace function public.get_learning_stats(
  p_user_id uuid,
  p_today date default current_date
)
returns table (
  total_xp integer,
  current_streak integer,
  best_streak integer,
  draft2_count integer,
  retake_count integer,
  flashcard_review_count integer,
  error_log_count integer,
  mock_test_count integer,
  last_study_date date,
  weekly_mock_completed boolean,
  claimed_reward_days integer[],
  repaired_dates date[]
)
language sql
stable
security invoker
set search_path = public
as $$
with session_dates as (
  select distinct date::date as study_date
  from public.study_sessions
  where user_id = p_user_id
    and p_user_id = (select auth.uid())
  union
  select distinct missed_date::date as study_date
  from public.streak_repairs
  where user_id = p_user_id
    and p_user_id = (select auth.uid())
),
islands as (
  select
    study_date,
    study_date - (row_number() over (order by study_date))::integer as streak_group
  from session_dates
),
streak_groups as (
  select
    min(study_date) as start_date,
    max(study_date) as end_date,
    count(*)::integer as streak_len
  from islands
  group by streak_group
)
select
  coalesce((select sum(xp_earned)::integer from public.study_sessions where user_id = p_user_id and p_user_id = (select auth.uid())), 0) as total_xp,
  coalesce((
    select streak_len
    from streak_groups
    where end_date in (p_today, p_today - 1)
    order by end_date desc
    limit 1
  ), 0) as current_streak,
  coalesce((select max(streak_len) from streak_groups), 0) as best_streak,
  coalesce((select count(*)::integer from public.writing_attempts where user_id = p_user_id and p_user_id = (select auth.uid()) and nullif(btrim(coalesce(draft2, '')), '') is not null), 0) as draft2_count,
  coalesce((select count(*)::integer from public.speaking_attempts where user_id = p_user_id and p_user_id = (select auth.uid())), 0) as retake_count,
  coalesce((select sum(review_count)::integer from public.flashcards where user_id = p_user_id and p_user_id = (select auth.uid())), 0) as flashcard_review_count,
  coalesce((select count(*)::integer from public.error_logs where user_id = p_user_id and p_user_id = (select auth.uid())), 0) as error_log_count,
  coalesce((select count(*)::integer from public.study_sessions where user_id = p_user_id and p_user_id = (select auth.uid()) and skill in ('mock', 'exam')), 0) as mock_test_count,
  (select max(study_date) from session_dates) as last_study_date,
  exists (
    select 1
    from public.study_sessions
    where user_id = p_user_id
      and p_user_id = (select auth.uid())
      and skill in ('mock', 'exam')
      and date between p_today - 6 and p_today
  ) as weekly_mock_completed,
  array(
    select milestone_day
    from public.cash_reward_claims
    where user_id = p_user_id
      and p_user_id = (select auth.uid())
    order by milestone_day
  ) as claimed_reward_days,
  array(
    select missed_date
    from public.streak_repairs
    where user_id = p_user_id
      and p_user_id = (select auth.uid())
    order by missed_date
  ) as repaired_dates;
$$;

create or replace function public.expected_cash_reward_amount(p_milestone_day integer)
returns integer
language sql
immutable
set search_path = public
as $$
  select case
    when p_milestone_day in (5, 10, 15) then 10
    when p_milestone_day = 20 then 50
    when p_milestone_day = 30 then 100
    when p_milestone_day > 30 and (p_milestone_day - 30) % 15 = 0
      then (100 * power(2, (p_milestone_day - 30) / 15))::integer
    else null
  end;
$$;

create or replace function public.record_reward_claim(
  p_milestone_day integer,
  p_amount_yuan integer,
  p_study_date date default current_date,
  p_request_id text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_claim_id uuid;
  v_expected_amount integer;
  v_current_streak integer;
  v_daily_done_count integer;
  v_request_id text := coalesce(nullif(btrim(p_request_id), ''), 'reward-' || p_milestone_day::text || '-' || p_study_date::text);
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  v_expected_amount := public.expected_cash_reward_amount(p_milestone_day);
  if v_expected_amount is null or v_expected_amount <> p_amount_yuan then
    raise exception 'Invalid reward milestone';
  end if;

  select current_streak into v_current_streak
  from public.get_learning_stats(v_user_id, p_study_date);

  if coalesce(v_current_streak, 0) < p_milestone_day then
    raise exception 'Reward milestone is not reached';
  end if;

  select cardinality(done_task_ids) into v_daily_done_count
  from public.daily_progress
  where user_id = v_user_id and study_date = p_study_date;

  if coalesce(v_daily_done_count, 0) < 6 then
    raise exception 'Complete daily tasks before claiming reward';
  end if;

  select id into v_claim_id
  from public.cash_reward_claims
  where user_id = v_user_id and request_id = v_request_id;

  if v_claim_id is not null then
    return v_claim_id;
  end if;

  insert into public.cash_reward_claims (user_id, milestone_day, amount_yuan, study_date, request_id)
  values (v_user_id, p_milestone_day, p_amount_yuan, p_study_date, v_request_id)
  on conflict (user_id, milestone_day) do update
    set claimed_at = public.cash_reward_claims.claimed_at
  returning id into v_claim_id;

  return v_claim_id;
end;
$$;

create or replace function public.record_streak_repair(
  p_missed_date date,
  p_repaired_at date default current_date,
  p_score integer default 100,
  p_request_id text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_repair_id uuid;
  v_request_id text := coalesce(nullif(btrim(p_request_id), ''), 'repair-' || p_missed_date::text);
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if p_repaired_at <> p_missed_date + 1 then
    raise exception 'Only yesterday can be repaired';
  end if;

  if p_score < 0 or p_score > 100 then
    raise exception 'Invalid repair score';
  end if;

  select id into v_repair_id
  from public.streak_repairs
  where user_id = v_user_id and request_id = v_request_id;

  if v_repair_id is not null then
    return v_repair_id;
  end if;

  insert into public.streak_repairs (user_id, missed_date, repaired_at, score, request_id)
  values (v_user_id, p_missed_date, p_repaired_at, p_score, v_request_id)
  on conflict (user_id, missed_date) do update
    set created_at = public.streak_repairs.created_at
  returning id into v_repair_id;

  return v_repair_id;
end;
$$;

revoke execute on function public.expected_cash_reward_amount(integer) from public, anon;
revoke execute on function public.record_reward_claim(integer, integer, date, text) from public, anon;
revoke execute on function public.record_streak_repair(date, date, integer, text) from public, anon;
grant execute on function public.expected_cash_reward_amount(integer) to authenticated, service_role;
grant execute on function public.record_reward_claim(integer, integer, date, text) to authenticated, service_role;
grant execute on function public.record_streak_repair(date, date, integer, text) to authenticated, service_role;
grant execute on function public.get_learning_stats(uuid, date) to authenticated, service_role;
