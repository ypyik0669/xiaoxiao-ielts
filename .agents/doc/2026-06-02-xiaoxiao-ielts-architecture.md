# Documentation Report: Xiaoxiao IELTS Architecture

**Date:** 2026-06-02
**Project Type:** CODING

## Coverage

- Project indicators found: `apps/web-vue/package.json`, `docs/`, `supabase/`, `packages/ielts-scoring/`
- Files discovered: 240
- TypeScript/Vue files: 147
- Test files: 45
- SQL migrations: 21
- Documentation coverage for requested architecture map: complete for entry points, routes, stores, services, backend functions, database/RPC, content, deployment, and tests.

## Generated

- `docs/code-map/xiaoxiao-ielts-architecture.md`

## Validation Performed

- Read repository file inventory with `rg --files`.
- Read app entry points: `main.ts`, `App.vue`, router, Vite/package config.
- Read all Pinia stores.
- Read key frontend services, local content bridge, Supabase adapter, scoring services, and shared scoring package.
- Read Supabase Edge Function structure and SQL migrations.
- Read deployment and source/scoring docs.
- Collected file/line references for key claims.

## Gaps Found

- The root `README.md` says backend integration is future-phase, but the current repo contains Supabase Auth, database migrations, RPCs, and Edge Functions. Architecture doc calls this out as stale.
- Some later SQL migrations add policies for tables that are not explicitly created in this repo snapshot (`goals`, `skill_scores`, `coach_notes`, `gamification_stats`, `badges`); these are noted as non-core/drift-repair policy references rather than core tables.

## Next Steps

- Keep `docs/code-map/xiaoxiao-ielts-architecture.md` updated when route/store/service/Supabase contracts change.
- Consider updating `README.md` to match the current Supabase-backed architecture.
