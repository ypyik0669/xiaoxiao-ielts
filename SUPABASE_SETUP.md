# Supabase setup

The web app reads Supabase from `apps/web-vue/.env`.

Current local development values:

```sh
VITE_SUPABASE_URL=https://aqjhycrcbgluunwswtrc.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable key>
```

Do not put the Postgres password, service role key, or Supabase access token in frontend code.
Do not put Gemini or DeepSeek API keys in Vite env files. They must live in Supabase Edge Function secrets only.

## Apply database schema

Option A: Supabase SQL Editor

1. Open the Supabase project dashboard.
2. Go to SQL Editor.
3. Run every file in `supabase/migrations/` in filename order.
4. Verify that the final migration applied is
   `202605270001_finalize_audit_repairs.sql`.

Option B: Supabase CLI

```sh
supabase login
supabase init
supabase link --project-ref aqjhycrcbgluunwswtrc
supabase db push
```

Current local verification on 2026-05-27:

- `supabase` is not on global PATH (`where.exe supabase` returns no match).
- `npx --yes supabase@latest --version` works and reports `2.101.0`.
- The local project is linked to Supabase project ref `aqjhycrcbgluunwswtrc`.
- `codex mcp list` and `codex mcp get supabase` show a configured, enabled
  Supabase MCP server for `aqjhycrcbgluunwswtrc` using OAuth.
- The active Codex resource list in this session did not expose Supabase MCP
  resources, so deployment checks used the CLI instead.

Do not run `supabase db push` blindly until the remote migration history is
reconciled. `supabase migration list --linked` currently shows local migrations
that are absent remotely and nine remote timestamp migrations that are absent
locally. The latest dry-run also required a valid `SUPABASE_DB_PASSWORD` for
`cli_login_postgres`. Repair or pull the remote migration history deliberately
before applying new schema changes.

The shared IELTS scoring contract lives in `packages/ielts-scoring` so Node
tests can import `@ielts/scoring` without reaching into Edge Function internals.
`supabase/functions/_shared/ieltsExaminer.ts` is kept as a compatibility
re-export for deployed Edge Functions.

## Deploy AI scoring

The frontend calls Supabase Edge Functions for AI scoring. The functions use:

- Writing primary model: `deepseek-v4-pro`
- Writing fallback model: `gemini-3.5-flash`
- Speaking model: `gemini-3.5-flash`
- Gemini health-check model: `gemini-3.5-flash`

The function rejects anonymous requests, so the learner must log in from Settings before AI scoring runs.

Set secrets and deploy after `supabase login` and `supabase link`:

```sh
supabase secrets set GEMINI_MODEL=gemini-3.5-flash
supabase secrets set WRITING_GEMINI_FALLBACK_MODEL=gemini-3.5-flash
supabase secrets set SPEAKING_GEMINI_MODEL=gemini-3.5-flash
supabase secrets set GEMINI_HEALTH_MODEL=gemini-3.5-flash
supabase secrets set DEEPSEEK_MODEL=deepseek-v4-pro
supabase secrets set AI_DAILY_LIMIT_PER_SKILL=30
supabase secrets set AI_COOLDOWN_SECONDS=45
supabase secrets set GEMINI_API_KEY=<Gemini API key>
supabase secrets set DEEPSEEK_API_KEY=<DeepSeek API key>
supabase functions deploy score-writing
supabase functions deploy score-speaking
supabase functions deploy ai-health
```

For local function testing, put the same values in an ignored `supabase/.env.local` and run:

```sh
supabase functions serve score-writing --env-file supabase/.env.local
```
