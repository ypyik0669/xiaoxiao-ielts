revoke all on table public.ai_request_logs from anon, authenticated;
revoke all on table public.study_sessions from anon, authenticated;
revoke all on table public.mock_results from anon, authenticated;

grant select on table public.ai_request_logs to authenticated;
grant select on table public.study_sessions to authenticated;
grant select on table public.mock_results to authenticated;

grant execute on function public.record_study_session(text, integer, integer, date, text) to authenticated;
grant execute on function public.record_mock_result(date, jsonb, text[], integer, integer, text) to authenticated;
grant execute on function public.get_learning_stats(uuid, date) to authenticated;

revoke execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) from anon, authenticated;
revoke execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) from anon, authenticated;

grant execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) to service_role;
grant execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) to service_role;;
