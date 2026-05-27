drop policy if exists "profiles are private" on public.private_profiles;
create policy "profiles are private"
  on public.private_profiles
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "daily progress is private" on public.daily_progress;
create policy "daily progress is private"
  on public.daily_progress
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "error logs are private" on public.error_logs;
drop policy if exists "user_own_error_logs" on public.error_logs;
create policy "error logs are private"
  on public.error_logs
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "study sessions are private" on public.study_sessions;
drop policy if exists "user_own_study_sessions" on public.study_sessions;
create policy "study sessions are private"
  on public.study_sessions
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "writing attempts are private" on public.writing_attempts;
create policy "writing attempts are private"
  on public.writing_attempts
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "flashcards are private" on public.flashcards;
drop policy if exists "user_own_flashcards" on public.flashcards;
create policy "flashcards are private"
  on public.flashcards
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "speaking attempts are private" on public.speaking_attempts;
create policy "speaking attempts are private"
  on public.speaking_attempts
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "ai request logs are private" on public.ai_request_logs;
create policy "ai request logs are private"
  on public.ai_request_logs
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "mock results are private" on public.mock_results;
create policy "mock results are private"
  on public.mock_results
  for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index if not exists idx_flashcards_next
  on public.flashcards (user_id, next_review);

drop index if exists public.flashcards_user_next_review_idx;;
