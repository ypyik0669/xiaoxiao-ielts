alter table public.ai_request_logs
  drop constraint if exists ai_request_logs_skill_check;

alter table public.ai_request_logs
  add constraint ai_request_logs_skill_check check (skill in ('W', 'S', 'H'));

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
  if p_user_id is null or p_request_id is null or btrim(p_request_id) = '' then
    raise exception 'AI_INVALID_FINISH_REQUEST';
  end if;

  if p_skill not in ('W', 'S', 'H') then
    raise exception 'AI_INVALID_FINISH_SKILL';
  end if;

  if p_status not in ('success', 'error') then
    raise exception 'AI_INVALID_FINISH_STATUS';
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

revoke execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) from anon, authenticated;
revoke execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) from anon, authenticated;

grant execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) to service_role;
grant execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) to service_role;;
