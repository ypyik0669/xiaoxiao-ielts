# EdgeOne deployment

Production is deployed from the `main` branch to EdgeOne Pages:

- URL: `https://ielts.zh-cn.edgeone.cool`
- Build root: repository root
- Build command: `cd apps/web-vue && npm run build`
- Output directory: `apps/web-vue/dist`
- Node version: `22.11.0`

## Required EdgeOne Pages environment variables

Set these in EdgeOne Pages project settings under Build & Deploy environment variables:

```sh
VITE_SUPABASE_URL=https://aqjhycrcbgluunwswtrc.supabase.co
VITE_SUPABASE_ANON_KEY=<Supabase publishable key>
VITE_ROUTER_MODE=hash
```

Only `VITE_` variables belong in EdgeOne Pages because they are embedded in the browser bundle.

Do not put these secrets in EdgeOne Pages frontend variables:

- `GEMINI_API_KEY`
- `DEEPSEEK_API_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Those values must stay in Supabase Edge Function secrets.

## Mainland China performance notes

EdgeOne accelerates the static app shell, JS, CSS, and images. The app defaults to hash routing (`/#/writing`) so browser refreshes do not depend on an EdgeOne SPA rewrite rule. Dynamic user data still depends on Supabase Auth, Supabase PostgREST, and Supabase Edge Functions. If Beijing users still see slow login, slow profile sync, or slow AI scoring after static assets are cached, the backend path is the bottleneck and needs a mainland-hosted API/database/model gateway.
