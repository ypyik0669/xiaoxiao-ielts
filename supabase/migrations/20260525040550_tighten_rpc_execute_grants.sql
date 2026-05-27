revoke execute on function public.record_study_session(text, integer, integer, date, text) from public, anon;
revoke execute on function public.record_mock_result(date, jsonb, text[], integer, integer, text) from public, anon;
revoke execute on function public.get_learning_stats(uuid, date) from public, anon;
revoke execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) from public, anon, authenticated;
revoke execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) from public, anon, authenticated;

grant execute on function public.record_study_session(text, integer, integer, date, text) to authenticated, service_role;
grant execute on function public.record_mock_result(date, jsonb, text[], integer, integer, text) to authenticated, service_role;
grant execute on function public.get_learning_stats(uuid, date) to authenticated, service_role;
grant execute on function public.claim_ai_request(uuid, text, text, integer, timestamptz, timestamptz, timestamptz, text, text) to service_role;
grant execute on function public.finish_ai_request(uuid, text, text, text, text, text, integer, text) to service_role;;
