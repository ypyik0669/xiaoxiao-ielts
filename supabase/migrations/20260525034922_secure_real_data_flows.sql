-- Align production drift, move trusted writes behind RPCs, and aggregate dashboard stats in Postgres.

alter table public.study_sessions
  alter column date type date using nullif(date, '')::date,
  alter column date set default current_date,
  alter column date set not null,
  alter column duration_min set default 0,
  alter column duration_min set not null,
  alter column xp_earned set default 0,
  alter column xp_earned set not null;

alter table public.study_sessions
  add column if not exists request_id text;

alter table public.mock_results
  add column if not exists request_id text;

create unique index if not exists study_sessions_user_request_key
  on public.study_sessions (user_id, request_id)
  where request_id is not null;

create unique index if not exists mock_results_user_request_key
  on public.mock_results (user_id, request_id)
  where request_id is not null;

create unique index if not exists ai_request_logs_user_request_key
  on public.ai_request_logs (user_id, request_id);

create or replace function public.is_valid_ielts_scores(scores jsonb)
returns boolean
language plpgsql
immutable
as $$
declare
  key text;
  value numeric;
begin
  if jsonb_typeof(scores) <> 'object' then
    return false;
  end if;

  foreach key in array array['L', 'R', 'W', 'S', 'overall'] loop
    if not scores ? key then
      return false;
    end if;

    value := (scores ->> key)::numeric;
    if value < 0 or value > 9 or value * 4 <> trunc(value * 4) then
      return false;
    end if;
  end loop;

  return true;
exception
  when others then
    return false;
end;
$$;

alter table public.mock_results
  drop constraint if exists mock_results_scores_valid,
  add constraint mock_results_scores_valid check (public.is_valid_ielts_scores(scores));

alter table public.study_sessions
  drop constraint if exists study_sessions_skill_valid,
  add constraint study_sessions_skill_valid check (skill in ('L', 'R', 'W', 'S', 'vocab', 'mock', 'exam', 'review'));

alter table public.study_sessions
  drop constraint if exists study_sessions_duration_reasonable,
  add constraint study_sessions_duration_reasonable check (duration_min between 0 and 600);

alter table public.study_sessions
  drop constraint if exists study_sessions_xp_reasonable,
  add constraint study_sessions_xp_reasonable check (xp_earned between 0 and 500);

create or replace function public.record_study_session(
  p_skill text,
  p_duration_min integer,
  p_xp_earned integer,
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
  v_session_id uuid;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if p_skill not in ('L', 'R', 'W', 'S', 'vocab', 'mock', 'exam', 'review') then
    raise exception 'Invalid study session skill';
  end if;

  if p_duration_min < 0 or p_duration_min > 600 then
    raise exception 'Invalid study session duration';
  end if;

  if p_xp_earned < 0 or p_xp_earned > 500 then
    raise exception 'Invalid study session XP';
  end if;

  if p_request_id is not null then
    select id into v_session_id
    from public.study_sessions
    where user_id = v_user_id and request_id = p_request_id;

    if v_session_id is not null then
      return v_session_id;
    end if;
  end if;

  insert into public.study_sessions (user_id, skill, duration_min, xp_earned, date, request_id)
  values (v_user_id, p_skill, p_duration_min, p_xp_earned, p_study_date, p_request_id)
  returning id into v_session_id;

  return v_session_id;
end;
$$;

create or replace function public.record_mock_result(
  p_completed_at date,
  p_scores jsonb,
  p_weaknesses text[] default '{}',
  p_duration_min integer default 164,
  p_xp_earned integer default 50,
  p_request_id text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_mock_id uuid;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if not public.is_valid_ielts_scores(p_scores) then
    raise exception 'Invalid mock result scores';
  end if;

  if p_request_id is not null then
    select id into v_mock_id
    from public.mock_results
    where user_id = v_user_id and request_id = p_request_id;

    if v_mock_id is not null then
      return v_mock_id;
    end if;
  end if;

  insert into public.mock_results (user_id, completed_at, scores, weaknesses, request_id)
  values (v_user_id, p_completed_at, p_scores, coalesce(p_weaknesses, '{}'), p_request_id)
  returning id into v_mock_id;

  perform public.record_study_session('mock', p_duration_min, p_xp_earned, p_completed_at, 'mock-session-' || coalesce(p_request_id, v_mock_id::text));

  return v_mock_id;
end;
$$;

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
  weekly_mock_completed boolean
)
language sql
stable
security invoker
as $$
with session_dates as (
  select distinct date::date as study_date
  from public.study_sessions
  where user_id = p_user_id
    and p_user_id = auth.uid()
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
  coalesce((select sum(xp_earned)::integer from public.study_sessions where user_id = p_user_id and p_user_id = auth.uid()), 0) as total_xp,
  coalesce((
    select streak_len
    from streak_groups
    where end_date in (p_today, p_today - 1)
    order by end_date desc
    limit 1
  ), 0) as current_streak,
  coalesce((select max(streak_len) from streak_groups), 0) as best_streak,
  coalesce((select count(*)::integer from public.writing_attempts where user_id = p_user_id and p_user_id = auth.uid() and nullif(btrim(coalesce(draft2, '')), '') is not null), 0) as draft2_count,
  coalesce((select count(*)::integer from public.speaking_attempts where user_id = p_user_id and p_user_id = auth.uid()), 0) as retake_count,
  coalesce((select sum(review_count)::integer from public.flashcards where user_id = p_user_id and p_user_id = auth.uid()), 0) as flashcard_review_count,
  coalesce((select count(*)::integer from public.error_logs where user_id = p_user_id and p_user_id = auth.uid()), 0) as error_log_count,
  coalesce((select count(*)::integer from public.study_sessions where user_id = p_user_id and p_user_id = auth.uid() and skill in ('mock', 'exam')), 0) as mock_test_count,
  (select max(study_date) from session_dates) as last_study_date,
  exists (
    select 1
    from public.study_sessions
    where user_id = p_user_id
      and p_user_id = auth.uid()
      and skill in ('mock', 'exam')
      and date between p_today - 6 and p_today
  ) as weekly_mock_completed;
$$;

create or replace function public.claim_ai_request(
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
    raise exception 'Invalid AI quota request';
  end if;

  if p_skill not in ('W', 'S') then
    raise exception 'Invalid AI quota skill';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || p_skill, 0));

  select status into v_existing_status
  from public.ai_request_logs
  where user_id = p_user_id and request_id = p_request_id;

  if v_existing_status in ('started', 'success') then
    return;
  end if;

  select count(*)::integer into v_count
  from public.ai_request_logs
  where user_id = p_user_id
    and skill = p_skill
    and status in ('started', 'success', 'error')
    and created_at >= p_day_start
    and created_at < p_day_end;

  if v_count >= p_daily_limit then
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
    raise exception 'AI_COOLDOWN_ACTIVE';
  end if;

  insert into public.ai_request_logs (user_id, request_id, skill, provider, model, status)
  values (p_user_id, p_request_id, p_skill, p_provider, p_model, 'started')
  on conflict (user_id, request_id) do update
    set status = 'started',
        provider = excluded.provider,
        model = excluded.model,
        error_message = null,
        latency_ms = null;
end;
$$;

create or replace function public.finish_ai_request(
  p_user_id uuid,
  p_request_id text,
  p_skill text,
  p_provider text,
  p_model text,
  p_status text,
  p_latency_ms integer default null,
  p_error_message text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_status not in ('success', 'error', 'rate_limited') then
    raise exception 'Invalid AI request status';
  end if;

  insert into public.ai_request_logs (
    user_id,
    request_id,
    skill,
    provider,
    model,
    status,
    latency_ms,
    error_message
  )
  values (
    p_user_id,
    p_request_id,
    p_skill,
    p_provider,
    p_model,
    p_status,
    p_latency_ms,
    p_error_message
  )
  on conflict (user_id, request_id) do update
    set provider = excluded.provider,
        model = excluded.model,
        status = excluded.status,
        latency_ms = excluded.latency_ms,
        error_message = excluded.error_message;
end;
$$;

revoke insert, update, delete on public.ai_request_logs from anon, authenticated;
revoke insert, update, delete on public.study_sessions from anon, authenticated;
revoke insert, update, delete on public.mock_results from anon, authenticated;

grant select on public.ai_request_logs to authenticated;
grant select on public.study_sessions to authenticated;
grant select on public.mock_results to authenticated;

grant execute on function public.record_study_session(text, integer, integer, date, text) to authenticated;
grant execute on function public.record_mock_result(date, jsonb, text[], integer, integer, text) to authenticated;
grant execute on function public.get_learning_stats(uuid, date) to authenticated;
grant execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) to service_role;
grant execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) to service_role;

drop policy if exists "ai request logs are private" on public.ai_request_logs;
create policy "ai request logs are readable by owner"
  on public.ai_request_logs
  for select
  using ((select auth.uid()) = user_id);

drop policy if exists "study sessions are private" on public.study_sessions;
create policy "study sessions are readable by owner"
  on public.study_sessions
  for select
  using ((select auth.uid()) = user_id);

drop policy if exists "mock results are private" on public.mock_results;
create policy "mock results are readable by owner"
  on public.mock_results
  for select
  using ((select auth.uid()) = user_id);;
