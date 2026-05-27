alter table public.ai_request_logs
  drop constraint if exists ai_request_logs_skill_check;

alter table public.ai_request_logs
  add constraint ai_request_logs_skill_check check (skill in ('W', 'S', 'H'));

drop function if exists public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text);

create function public.claim_ai_request(
  p_user_id uuid,
  p_request_id text,
  p_skill text,
  p_daily_limit integer,
  p_cooldown_start timestamptz,
  p_day_start timestamptz,
  p_day_end timestamptz,
  p_provider text,
  p_model text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_status text;
  v_count integer;
begin
  if p_user_id is null or p_request_id is null or btrim(p_request_id) = '' then
    raise exception 'AI_INVALID_QUOTA_REQUEST';
  end if;

  if p_skill not in ('W', 'S', 'H') then
    raise exception 'AI_INVALID_QUOTA_SKILL';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || p_skill, 0));

  select status into v_existing_status
  from public.ai_request_logs
  where user_id = p_user_id and request_id = p_request_id;

  if v_existing_status is not null then
    raise exception 'AI_DUPLICATE_REQUEST_ID';
  end if;

  select count(*)::integer into v_count
  from public.ai_request_logs
  where user_id = p_user_id
    and skill = p_skill
    and status in ('started', 'success', 'error')
    and created_at >= p_day_start
    and created_at < p_day_end;

  if v_count >= p_daily_limit then
    insert into public.ai_request_logs (user_id, request_id, skill, provider, model, status, error_message)
    values (p_user_id, p_request_id, p_skill, p_provider, p_model, 'rate_limited', 'daily limit')
    on conflict (user_id, request_id) do nothing;
    raise exception 'AI_DAILY_LIMIT_REACHED';
  end if;

  if exists (
    select 1
    from public.ai_request_logs
    where user_id = p_user_id
      and skill = p_skill
      and status in ('started', 'success', 'error')
      and created_at >= p_cooldown_start
  ) then
    insert into public.ai_request_logs (user_id, request_id, skill, provider, model, status, error_message)
    values (p_user_id, p_request_id, p_skill, p_provider, p_model, 'rate_limited', 'cooldown')
    on conflict (user_id, request_id) do nothing;
    raise exception 'AI_COOLDOWN_ACTIVE';
  end if;

  insert into public.ai_request_logs (user_id, request_id, skill, provider, model, status)
  values (p_user_id, p_request_id, p_skill, p_provider, p_model, 'started');
end;
$$;

drop function if exists public.get_learning_stats(uuid, date);

create function public.get_learning_stats(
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

revoke execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) to service_role;

revoke execute on function public.get_learning_stats(uuid, date) from public, anon;
grant execute on function public.get_learning_stats(uuid, date) to authenticated, service_role;

comment on function public.get_learning_stats(uuid, date)
  is 'retake_count is retained for API compatibility and represents completed speaking recordings.';

create or replace function public.expected_cash_reward_amount(p_milestone_day integer)
returns integer
language sql
immutable
set search_path = public
as $$
  select case
    when p_milestone_day in (5, 10, 15) then 10
    when p_milestone_day >= 20 and p_milestone_day <= 180 and p_milestone_day % 5 = 0
      then (50 * power(2, (p_milestone_day - 20) / 15))::integer
    else null
  end;
$$;

revoke execute on function public.expected_cash_reward_amount(integer) from public, anon;
grant execute on function public.expected_cash_reward_amount(integer) to authenticated, service_role;
