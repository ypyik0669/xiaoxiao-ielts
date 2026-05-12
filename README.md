# IELTS BandBoost Web App

This repository contains a multilingual web application designed to help users
improve their IELTS Academic scores from **band&nbsp;4.5–5.0** to **band&nbsp;6.5**
within **8–12 weeks**.  The project is split into a _plan layer_ (the ten‑week
course and diagnostics) and a _product layer_ (the web application that
delivers content, collects data, provides feedback, and drives the learning
loop).  It draws on research‑backed training methods and is optimised for
high‑intensity study routines.

The current version implements a Vue 3 application scaffold with all of the
core pages and components described in the accompanying research report.  It
includes stub implementations for timers, dashboards, rubrics, flashcards and
more.  Back‑end integration (e.g. authentication, database storage and AI
scoring) is left for a future phase.

## Monorepo structure

```
ielts-bandboost/
├─ apps/
│  └─ web-vue/       # Vue 3 + Vite + TypeScript application
│     ├─ public/
│     ├─ src/
│     │  ├─ assets/    # Static assets (logos, icons, placeholder images)
│     │  ├─ components/  # Reusable UI components
│     │  │  ├─ dashboard/
│     │  │  ├─ diagnostic/
│     │  │  ├─ listening/
│     │  │  ├─ reading/
│     │  │  ├─ writing/
│     │  │  ├─ speaking/
│     │  │  ├─ flashcards/
│     │  │  ├─ analytics/
│     │  │  └─ gamification/
│     │  ├─ pages/      # Top–level pages wired into the router
│     │  ├─ router/
│     │  ├─ stores/
│     │  ├─ services/
│     │  ├─ types/
│     │  ├─ styles/
│     │  └─ main.ts
│     ├─ index.html
│     ├─ package.json
│     ├─ tsconfig.json
│     └─ vite.config.ts
├─ content/          # Sample lesson, flashcard and rubric content
└─ docs/             # Additional documentation (product spec, tech spec, etc.)
```

The root of the repository is intentionally kept minimal.  The only
executable code lives in `apps/web-vue`.  Additional packages, database
migrations and serverless functions would live under `packages/` and
`supabase/` in later phases.

## Getting started

1. **Install dependencies** (requires Node ≥ 18).  The project uses `npm` but
   can just as easily be run with `pnpm` or `yarn`:

   ```sh
   cd apps/web-vue
   npm install
   ```

2. **Run the dev server**:

   ```sh
   npm run dev
   ```

   This will start a Vite development server at `http://localhost:5173/`.

3. **Build for production**:

   ```sh
   npm run build
   ```

   The built files will be output to `dist/`.  These can be deployed to
   Vercel, Netlify or any static hosting provider.

## Design highlights

The application emphasises a Chinese‑first user interface, high‑contrast
timers, responsive layouts and a structured learning dashboard.  It follows
the guidelines laid out in the accompanying research report:

* **High‑intensity study dashboard** – the home page shows today’s tasks,
  predicted band scores, a radar chart of strengths/weaknesses and streak
  statistics.
* **Diagnostic test and planning** – users are guided through a baseline
  assessment that produces an actionable study plan for each week of the
  course.
* **Four skill practice pages** – listening, reading, writing and speaking
  pages offer timers, input/output widgets and placeholders for AI scoring.
* **Review centre** – error logs and weak skill heatmaps encourage
  reflection and targeted practice.
* **Flashcards** – a spaced repetition deck helps learners internalise
  lexical bundles with examples.
* **Coach dashboard** – a companion view for a tutor or partner to monitor
  progress and offer encouragement.

None of these components are fully functional yet; they provide the
structural foundation for you to implement the business logic and integrate
with a back‑end of your choice.
