create or replace function public.is_valid_ielts_scores(scores jsonb)
returns boolean
language plpgsql
immutable
set search_path = public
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
set search_path = public
as $$
with session_dates as (
  select distinct date::date as study_date
  from public.study_sessions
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
  ) as weekly_mock_completed;
$$;

do $$
begin
  if to_regclass('public.coach_notes') is not null then
    execute 'create index if not exists coach_notes_coach_id_idx on public.coach_notes (coach_id)';
    execute 'drop policy if exists "user_see_own_coach_notes" on public.coach_notes';
    execute 'create policy "user_see_own_coach_notes" on public.coach_notes for select using ((select auth.uid()) = user_id)';
    execute 'drop policy if exists "coach_insert_notes" on public.coach_notes';
    execute 'create policy "coach_insert_notes" on public.coach_notes for insert with check (((select auth.uid()) = coach_id) or ((select auth.uid()) is not null))';
  end if;

  if to_regclass('public.goals') is not null then
    execute 'drop policy if exists "user_own_goals" on public.goals';
    execute 'create policy "user_own_goals" on public.goals for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)';
  end if;

  if to_regclass('public.skill_scores') is not null then
    execute 'drop policy if exists "user_own_skill_scores" on public.skill_scores';
    execute 'create policy "user_own_skill_scores" on public.skill_scores for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)';
  end if;

  if to_regclass('public.gamification_stats') is not null then
    execute 'drop policy if exists "user_own_gamification_stats" on public.gamification_stats';
    execute 'create policy "user_own_gamification_stats" on public.gamification_stats for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)';
  end if;

  if to_regclass('public.badges') is not null then
    execute 'drop policy if exists "auth_read_badges" on public.badges';
    execute 'create policy "auth_read_badges" on public.badges for select using ((select auth.role()) = ''authenticated'')';
  end if;
end $$;
