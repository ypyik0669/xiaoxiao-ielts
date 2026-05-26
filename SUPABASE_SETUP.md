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
3. Paste and run `supabase/migrations/202605170001_private_ielts_schema.sql`.
4. Paste and run `supabase/migrations/202605170002_learning_infra.sql`.

Option B: Supabase CLI

```sh
supabase login
supabase init
supabase link --project-ref aqjhycrcbgluunwswtrc
supabase db push
```

This machine does not currently have the Supabase CLI on PATH.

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
