# Xiaoxiao IELTS Technical Architecture Map

Generated: 2026-06-02

This code map covers the current `<repo-root>` repository. It is based on a direct read of the Vue app, Pinia stores, services, Supabase Edge Functions, SQL migrations, content modules, scripts, deployment config, and tests.

## Executive Summary

Xiaoxiao IELTS is a Vue 3 + Vite + TypeScript IELTS study app for Chinese-first learners. The app combines a local training product layer with optional Supabase-backed cloud sync, AI scoring, mock-exam history, rewards, and streak repair.

Key repository facts:

| Area | Count / detail |
| --- | --- |
| Total tracked files discovered | 240 |
| TypeScript / Vue source files | 147 |
| Test files | 45 |
| Supabase SQL migrations | 21 |
| Listening MP3 assets | 48 |
| Measured source/doc/config lines | ~28,629 |
| Frontend package | `apps/web-vue` |
| Shared scoring package | `packages/ielts-scoring` |
| Backend surface | Supabase Auth, PostgREST tables/RPCs, Edge Functions |

The repository is no longer only a scaffold: the README still says backend integration is future work, but the current code includes Supabase Auth, private profile sync, cloud progress, AI Edge Functions, RLS migrations, and production deployment documentation.

## Complete System Diagram

```mermaid
flowchart TB
  User["Learner / coach using browser"]
  Browser["Vue app shell<br/>apps/web-vue"]

  subgraph Frontend["Frontend: Vue 3 + Vite"]
    Main["main.ts<br/>createApp, Pinia, router, auth init"]
    App["App.vue<br/>auth layout vs app layout"]
    Router["router/index.ts<br/>16 route records + auth guard"]
    Layout["SidebarNav + BottomNav<br/>global navigation"]
    Pages["pages/*<br/>dashboard, diagnostic, plan, library,<br/>listening, reading, writing, speaking,<br/>mock-tests, review, flashcards, coach,<br/>settings, profile, streak-repair"]
    Components["components/*<br/>dashboard widgets, exam answer sheet,<br/>audio player, rubric panels, recorder,<br/>flashcard deck, gamification widgets"]
    Styles["styles/global.css + theme.css<br/>visual tokens and responsive layout"]
  end

  subgraph State["Client state: Pinia stores"]
    AuthStore["supabase-auth<br/>session, sign in/up/out"]
    DashboardStore["dashboard<br/>private profile, daily tasks,<br/>recent errors, local/cloud sync"]
    FlashcardStore["flashcard<br/>due cards, SM-2-style review session"]
    GamificationStore["gamification<br/>XP, badges, streaks,<br/>cash rewards, repair dates"]
    ListeningStore["listening<br/>practice/mock section state"]
    ReadingStore["reading<br/>practice/mock passage state"]
    WritingStore["writing<br/>drafts, timer, AI rubric, mock tasks"]
    SpeakingStore["speaking<br/>prep/record/scoring, transcript,<br/>mock parts"]
    MockExamStore["mockExam<br/>cross-skill orchestration + snapshots"]
  end

  subgraph Services["Frontend services"]
    ContentService["contentLibrary<br/>local question/content pools + source registry"]
    PlanService["privateStudyPlan<br/>profile normalization + daily task generation"]
    DataService["dataService<br/>Supabase table/RPC adapter"]
    ObjectiveService["objectiveAnswerKeys<br/>local dev answer keys or remote function"]
    ScoringService["scoring.ts<br/>writing Edge Function client"]
    SpeakingScoring["speakingScoring.ts<br/>audio WAV/base64 + Edge Function client"]
    DiagnosticService["diagnosticScoring + objectiveDiagnostic<br/>local conservative baseline"]
    AudioServices["audioEncoding, mediaRecorder,<br/>listeningPlayback, speechSynthesis,<br/>microphoneErrors"]
    UXServices["i18n, theme, authRemember,<br/>debugLog, errorLogAnalytics,<br/>spacedRepetition, rewards, streakPuzzle"]
  end

  subgraph LocalContent["Local content and assets"]
    SrcContent["apps/web-vue/src/content/*<br/>writing, speaking, reading,<br/>listening, vocabulary, answer keys"]
    RootContent["content/*<br/>JSON lesson / flashcard / source-index data"]
    AudioAssets["public/audio/listening/*.mp3<br/>48 audio files"]
  end

  subgraph Supabase["Supabase backend"]
    Auth["Supabase Auth<br/>email/password sessions"]
    Tables["Postgres tables<br/>profiles, progress, attempts,<br/>flashcards, sessions, mock results,<br/>AI logs, rewards, repairs"]
    RPC["Postgres RPCs<br/>record_study_session,<br/>record_mock_result,<br/>get_learning_stats,<br/>claim_ai_request,<br/>finish_ai_request,<br/>record_reward_claim,<br/>record_streak_repair"]
    RLS["RLS + grants<br/>owner-read/write or RPC-gated writes"]
    Edge["Edge Functions<br/>score-writing, score-speaking,<br/>ielts-objective, ai-health"]
  end

  subgraph Providers["External model providers"]
    DeepSeek["DeepSeek<br/>writing primary"]
    Gemini["Gemini<br/>writing fallback, speaking,<br/>health check"]
  end

  subgraph Tooling["Tooling / ops"]
    Tests["Vitest + Vue Test Utils + Playwright"]
    Scripts["scripts/*<br/>AI scoring eval,<br/>source-index crawler"]
    Deploy["EdgeOne / Vercel static deployment"]
  end

  User --> Browser
  Browser --> Main --> App --> Router --> Pages
  App --> Layout
  Pages --> Components
  Pages --> State
  Components --> State
  State --> Services
  Services --> SrcContent
  Services --> RootContent
  Pages --> AudioAssets
  Services --> AudioAssets
  AuthStore --> Auth
  DataService --> Tables
  DataService --> RPC
  ScoringService --> Edge
  SpeakingScoring --> Edge
  ObjectiveService --> Edge
  Edge --> Auth
  Edge --> RPC
  RPC --> Tables
  Tables --> RLS
  Edge --> DeepSeek
  Edge --> Gemini
  Tests --> Frontend
  Tests --> Services
  Tests --> State
  Scripts --> Providers
  Deploy --> Browser
```

## Repository Structure

```text
.
|-- apps/web-vue/                  # Vue 3 + Vite app, the executable frontend
|   |-- src/main.ts                # app bootstrap, Pinia/router install, auth init, cloud sync watcher
|   |-- src/App.vue                # authenticated shell vs login shell
|   |-- src/router/                # route table and auth guard
|   |-- src/pages/                 # top-level route pages
|   |-- src/components/            # reusable UI and practice widgets
|   |-- src/stores/                # Pinia state modules
|   |-- src/services/              # business, data, scoring, audio, i18n, theme utilities
|   |-- src/content/               # bundled IELTS-style content and local answer keys
|   |-- public/audio/listening/    # MP3 listening assets
|   |-- e2e/                       # Playwright smoke test
|   |-- package.json               # npm scripts and dependencies
|   `-- vite.config.ts             # Vue plugin, aliases, dev server, test config
|-- packages/ielts-scoring/        # shared scoring prompt/calibration library
|-- supabase/
|   |-- functions/                 # Deno Edge Functions
|   |-- migrations/                # Postgres schema, RLS, RPC, grants
|   `-- config.toml                # local Supabase project config
|-- content/                       # JSON content samples and source-index data
|-- docs/                          # domain/source/scoring documentation
|-- fixtures/                      # AI scoring evaluation fixture
|-- scripts/                       # Deno/TS eval harness and source-index crawler
|-- edgeone.json                   # EdgeOne Pages build/security headers
|-- EDGEONE_DEPLOYMENT.md          # production deployment notes
|-- SUPABASE_SETUP.md              # Supabase setup/deploy notes
`-- AUDIT_REPORT.md                # security/audit notes
```

## Entry Points

| Entry | Location | Purpose |
| --- | --- | --- |
| NPM app scripts | `apps/web-vue/package.json:6` | `dev`, `typecheck`, `test`, `test:e2e`, `build`, `serve` |
| Vite config | `apps/web-vue/vite.config.ts:5` | Vue plugin, `@` alias, `@ielts/scoring` alias, dev port `5175`, Vitest excludes e2e |
| HTML host | `apps/web-vue/index.html:7` | Preconnects to `VITE_SUPABASE_URL` and mounts the app root |
| Vue bootstrap | `apps/web-vue/src/main.ts:14` | Creates Pinia and Vue app |
| Router install | `apps/web-vue/src/main.ts:18` | Installs Pinia and router |
| Auth/cloud sync watcher | `apps/web-vue/src/main.ts:27` | Watches `auth.user?.id` and syncs dashboard, flashcards, gamification |
| Auth initialization | `apps/web-vue/src/main.ts:51` | Calls `auth.initialize()` |
| App mount | `apps/web-vue/src/main.ts:53` | Mounts to `#app` |
| Shell selection | `apps/web-vue/src/App.vue:2` | Uses auth layout for `publicOnly` routes and app shell otherwise |
| Router table | `apps/web-vue/src/router/index.ts:13` | Defines all route records |
| Auth guard | `apps/web-vue/src/router/index.ts:123` | Calls `resolveAuthRedirect(to, useAuthStore())` |
| Edge Function: writing | `supabase/functions/score-writing/index.ts:94` | Signed-in AI writing scoring endpoint |
| Edge Function: speaking | `supabase/functions/score-speaking/index.ts:79` | Signed-in audio scoring endpoint |
| Edge Function: objective | `supabase/functions/ielts-objective/index.ts:225` | Signed-in listening/reading objective scoring endpoint |
| Edge Function: health | `supabase/functions/ai-health/index.ts:19` | Signed-in Gemini health check endpoint |

## Frontend Route Map

The router uses `createWebHistory()` only when `VITE_ROUTER_MODE === 'web'`; otherwise it defaults to hash routing. This is important for EdgeOne deployment because hash URLs do not rely on SPA rewrites.

| Path | Page | Auth metadata | Role |
| --- | --- | --- | --- |
| `/login` | `pages/login.vue` | `publicOnly` | Email/password sign in/up |
| `/` | `pages/index.vue` | `requiresAuth` | Daily dashboard |
| `/diagnostic` | `pages/diagnostic.vue` | `requiresAuth` | Local baseline diagnostic |
| `/plan` | `pages/plan.vue` | `requiresAuth` | Study plan view |
| `/library` | `pages/library.vue` | `requiresAuth` | Content/source library |
| `/listening` | `pages/listening.vue` | `requiresAuth` | Listening practice/mock module |
| `/reading` | `pages/reading.vue` | `requiresAuth` | Reading practice/mock module |
| `/writing` | `pages/writing.vue` | `requiresAuth` | Writing practice/mock module |
| `/speaking` | `pages/speaking.vue` | `requiresAuth` | Speaking recording/scoring |
| `/mock-tests` | `pages/mock-tests.vue` | `requiresAuth` | Full IELTS mock orchestration and results |
| `/review` | `pages/review.vue` | `requiresAuth` | Error log and retraining routes |
| `/flashcards` | `pages/flashcards.vue` | `requiresAuth` | Spaced repetition deck |
| `/coach` | `pages/coach.vue` | `requiresAuth` | Coach/tutor summary |
| `/settings` | `pages/settings.vue` | `requiresAuth` | Profile, cloud sync, locale, AI health |
| `/profile` | `pages/profile.vue` | `requiresAuth` | User/progress summary |
| `/streak-repair` | `pages/streak-repair.vue` | `requiresAuth` | Streak repair challenge |
| catch-all | `pages/not-found.vue` | `requiresAuth` | 404 fallback |

Router evidence: `apps/web-vue/src/router/index.ts:15`, `:21`, `:27`, `:33`, `:39`, `:45`, `:51`, `:57`, `:63`, `:69`, `:75`, `:81`, `:87`, `:93`, `:99`, `:105`, `:111`, `:119`.

## Frontend Module Architecture

```mermaid
flowchart LR
  AppShell["App.vue<br/>layout + sync warning"] --> RouterView["RouterView"]
  RouterView --> Pages["Route pages"]
  Pages --> Components["UI/practice components"]
  Pages --> Stores["Pinia stores"]
  Components --> Stores
  Stores --> Services["Services"]
  Services --> Content["src/content local libraries"]
  Services --> LocalStorage["localStorage/sessionStorage"]
  Services --> SupabaseClient["Supabase JS client"]
  SupabaseClient --> Auth["Supabase Auth"]
  SupabaseClient --> PostgREST["PostgREST tables"]
  SupabaseClient --> Rpc["Postgres RPC"]
  SupabaseClient --> Functions["Edge Functions"]
```

### Layout components

| Component | Role |
| --- | --- |
| `components/layout/SidebarNav.vue` | Desktop navigation, reads dashboard/gamification for badges or state |
| `components/layout/BottomNav.vue` | Mobile navigation |

### Dashboard components

| Component | Role |
| --- | --- |
| `TodayTaskQueue.vue` | Shows generated daily tasks and task routes |
| `BandPredictionCard.vue` | Displays predicted score state |
| `SkillRadar.vue` | Four-skill visual profile |
| `StreakWidget.vue` | Streak and repair entry point |
| `NextAction.vue` | Computed next action from daily task/error state |
| `RecentErrors.vue` | Error log preview |

### Practice components

| Area | Components |
| --- | --- |
| Listening | `AudioPlayer.vue`, `AnswerReview.vue` |
| Reading | `PassageViewer.vue`, `SynonymChain.vue` |
| Writing | `WritingPromptCard.vue`, `TimerPanel.vue`, `WritingRubricPanel.vue`, `DraftDiffViewer.vue` |
| Speaking | `SpeakingPromptCard.vue`, `SpeakingRecorder.vue`, `TranscriptPanel.vue`, `SpeakingAnalysisPanel.vue`, `RecordingHistory.vue` |
| Flashcards | `FlashcardDeck.vue` |
| Exam/mocking | `ExamAnswerSheet.vue` |
| Gamification | `BadgePopup.vue`, `XpToast.vue` |
| UI primitives | `AppIcon.vue` |

## State Stores

```mermaid
flowchart TB
  Auth["supabase-auth<br/>current Supabase user/session"] --> Bootstrap["main.ts watcher"]
  Bootstrap --> Dashboard["dashboard"]
  Bootstrap --> Flashcards["flashcard"]
  Bootstrap --> Gamification["gamification"]

  Dashboard --> Plan["privateStudyPlan"]
  Dashboard --> Data["dataService"]
  Dashboard --> LocalProfile["localStorage profile/progress/errors"]

  Flashcards --> SRS["spacedRepetition"]
  Flashcards --> Data
  Flashcards --> Gamification

  Gamification --> Data
  Gamification --> Rewards["rewardMilestones + streakPuzzle"]
  Gamification --> LocalStats["localStorage stats"]

  Mock["mockExam"] --> Listening["listening"]
  Mock --> Reading["reading"]
  Mock --> Writing["writing"]
  Mock --> Speaking["speaking"]
  Mock --> LocalMock["localStorage mock snapshots"]

  Listening --> Content["contentLibrary"]
  Reading --> Content
  Writing --> Content
  Speaking --> Content
  Writing --> WritingAI["scoring.ts -> score-writing"]
  Speaking --> SpeakingAI["speakingScoring.ts -> score-speaking"]
```

| Store | Location | Main state | Main effects |
| --- | --- | --- | --- |
| `auth` | `apps/web-vue/src/stores/supabase-auth.ts:10` | Supabase `user`, login flags, initialization | `getSession`, auth listener, sign up/in/out, timeout wrapper |
| `dashboard` | `apps/web-vue/src/stores/dashboard.ts:35` | private profile, generated daily tasks, recent errors, sync error | localStorage persistence, profile/progress/error cloud sync, daily-all-done XP session |
| `flashcard` | `apps/web-vue/src/stores/flashcard.ts:11` | card list, due cards, session progress | fetch/save flashcards, log vocab study session, sync gamification |
| `gamification` | `apps/web-vue/src/stores/gamification.ts:50` | XP, streaks, badges, reward claims, repair dates | local stats, `get_learning_stats`, `record_reward_claim`, `record_streak_repair` |
| `listening` | `apps/web-vue/src/stores/listening.ts:29` | selected section, playback phase, notes, answers, mock completion | local content session construction and answer-phase tracking |
| `reading` | `apps/web-vue/src/stores/reading.ts:29` | selected passage, skim/reading timers, answers, mock completion | local content session construction and answer-phase tracking |
| `writing` | `apps/web-vue/src/stores/writing.ts:38` | prompt, drafts, timer, rubric result, mock tasks | AI scoring, writing attempt persistence, study session logging, error log |
| `speaking` | `apps/web-vue/src/stores/speaking.ts:41` | cue card, prep/recording state, transcript, rubric, mock parts | audio scoring, speaking attempt persistence, study session logging |
| `mockExam` | `apps/web-vue/src/stores/mockExam.ts:47` | current IELTS module, module statuses, snapshots, score entry | configures four skill stores, persists/resumes mock state |

## Core Domain Types

| Type | Location | Purpose |
| --- | --- | --- |
| `User`, `Goal` | `apps/web-vue/src/types/index.ts:4`, `:12` | App-level learner and goal shapes |
| `SkillScores`, `SkillKey` | `apps/web-vue/src/types/index.ts:20`, `:28` | IELTS four-skill score vocabulary |
| `Task` | `apps/web-vue/src/types/index.ts:56` | Daily generated study task |
| `RubricResult` | `apps/web-vue/src/types/index.ts:113` | Writing AI scoring result with criterion scores, limits, evidence, revision comparison |
| `SpeakingRubricResult` | `apps/web-vue/src/types/index.ts:194` | Speaking AI scoring result with transcript, criteria, fluency/pronunciation metadata |
| `Flashcard` | `apps/web-vue/src/types/index.ts:143` | Spaced repetition card |
| `ErrorLog` | `apps/web-vue/src/types/index.ts:157` | Skill-specific error/review item |
| `Badge`, `WeeklyReport`, `CoachNote` | `apps/web-vue/src/types/index.ts:167`, `:176`, `:225` | Motivation, reporting, coach summary shapes |
| `XP_RULES` | `apps/web-vue/src/types/index.ts:233` | Reward values for actions |
| `PrivateStudyProfile` | `apps/web-vue/src/services/privateStudyPlan.ts:4` | User study preferences and exam target |
| `DailyTaskProgress` | `apps/web-vue/src/services/privateStudyPlan.ts:15` | Completed daily task IDs |
| `MockExamModule` | `apps/web-vue/src/stores/mockExam.ts:7` | One full-mock module definition |
| `CalibrationResult` | `packages/ielts-scoring/src/index.ts:22` | Shared calibrated score output |

## Service Layer Inventory

| Service | Location | Responsibility |
| --- | --- | --- |
| Supabase client | `apps/web-vue/src/lib/supabase.ts:8` | Creates Supabase client only when URL/key pass validation |
| Supabase config validation | `apps/web-vue/src/lib/supabaseConfig.ts:6` | Rejects empty, placeholder, non-HTTPS, non-`.supabase.co` URLs |
| `dataService` | `apps/web-vue/src/services/dataService.ts:56` | Single frontend adapter for profiles, progress, flashcards, attempts, errors, sessions, mock results, stats, rewards, repairs |
| `privateStudyPlan` | `apps/web-vue/src/services/privateStudyPlan.ts:27` | Default profile, date helpers, task generation, week math |
| `contentLibrary` | `apps/web-vue/src/services/contentLibrary.ts:25` | Library counts, source registry, deterministic daily content bundles |
| `scoring` | `apps/web-vue/src/services/scoring.ts:9` | Calls `score-writing` Edge Function and validates response shape |
| `speakingScoring` | `apps/web-vue/src/services/speakingScoring.ts:17` | Converts recording to WAV/base64, calls `score-speaking`, validates response |
| `objectiveAnswerKeys` | `apps/web-vue/src/services/objectiveAnswerKeys.ts:27` | Dev-mode local answer scoring; production remote scoring through `ielts-objective` |
| `objectiveAnswerKeys.local` | `apps/web-vue/src/services/objectiveAnswerKeys.local.ts:12` | Local answer-key lookup and full-mock remapping |
| `diagnosticScoring` | `apps/web-vue/src/services/diagnosticScoring.ts:66` | Local baseline estimate for listening/reading/writing/speaking |
| `objectiveDiagnostic` | `apps/web-vue/src/services/objectiveDiagnostic.ts:8` | Tiny answer-count helper for local diagnostic |
| Audio encoding | `apps/web-vue/src/services/audioEncoding.ts:1` | PCM/WAV/base64 conversion |
| Audio recording | `apps/web-vue/src/services/mediaRecorder.ts:9` | Browser MediaRecorder MIME selection/creation |
| Speech synthesis | `apps/web-vue/src/services/speechSynthesis.ts:27` | English voice selection, utterance creation, duration estimates |
| Listening playback | `apps/web-vue/src/services/listeningPlayback.ts:1` | Runtime playback script access |
| Spaced repetition | `apps/web-vue/src/services/spacedRepetition.ts:14` | Card interval/ease update and due-card filtering |
| Reward milestones | `apps/web-vue/src/services/rewardMilestones.ts:24` | Cash reward milestone schedule |
| Streak repair | `apps/web-vue/src/services/streakPuzzle.ts:25` | Recovery puzzle generation/validation |
| i18n | `apps/web-vue/src/services/i18n.ts:130` | Locale validation, persistence, root lang application, interpolation |
| Theme | `apps/web-vue/src/services/theme.ts:1` | Theme preference storage and root theme application |
| Auth remember | `apps/web-vue/src/services/authRemember.ts:1` | Remember-me email/session storage |
| Debug logging | `apps/web-vue/src/services/debugLog.ts:1` | Dev logging wrappers |
| Error analytics | `apps/web-vue/src/services/errorLogAnalytics.ts:10` | Review filtering, top tags, heatmap |
| AI progress | `apps/web-vue/src/services/aiProgress.ts:1` | UI stage labels during writing/speaking scoring |
| AI health | `apps/web-vue/src/services/aiHealth.ts:13` | Calls `ai-health` Edge Function |

## Data Flow: App Bootstrap and Cloud Sync

```mermaid
sequenceDiagram
  participant Main as main.ts
  participant Auth as auth store
  participant Dash as dashboard store
  participant Cards as flashcard store
  participant Game as gamification store
  participant Data as dataService
  participant Supa as Supabase

  Main->>Auth: initialize()
  Auth->>Supa: auth.getSession()
  Supa-->>Auth: session/user or null
  Main->>Main: watch auth.user?.id
  Main->>Dash: connectCloudUser(userId)
  Main->>Cards: connectCloudUser(userId)
  Main->>Game: connectCloudUser(userId)
  alt signed in
    Main->>Dash: syncFromCloud(userId)
    Dash->>Data: fetchPrivateProfile + fetchDailyProgress + fetchErrorLogs
    Data->>Supa: PostgREST tables
    Main->>Cards: syncFromCloud(userId)
    Cards->>Data: fetchFlashcards
    Main->>Game: syncFromCloud(userId)
    Game->>Data: fetchLearningStats RPC
  else anonymous / no config
    Dash->>Dash: load scoped localStorage
    Cards->>Cards: empty cards
    Game->>Game: load local gamification stats
  end
```

Implementation evidence: `apps/web-vue/src/main.ts:27`, `apps/web-vue/src/stores/dashboard.ts:145`, `apps/web-vue/src/stores/flashcard.ts:63`, `apps/web-vue/src/stores/gamification.ts:141`, `apps/web-vue/src/services/dataService.ts:56`.

## Data Flow: Daily Plan and Local Content

```mermaid
flowchart LR
  Profile["PrivateStudyProfile<br/>current band, target band,<br/>exam date, weak skills,<br/>study blocks"] --> Generate["generateDailyTasks(profile, date)"]
  Date["todayIso()"] --> Bundle["getDailyContentBundle(date)"]
  Bundle --> L["listening section"]
  Bundle --> R["reading passage"]
  Bundle --> W2["writing Task 2 prompt"]
  Bundle --> W1["writing Task 1 prompt"]
  Bundle --> S["speaking cue"]
  Bundle --> V["20 vocabulary chunks"]
  L --> Generate
  R --> Generate
  W2 --> Generate
  W1 --> Generate
  S --> Generate
  V --> Generate
  Generate --> Tasks["6 daily tasks<br/>L, R, W draft1, W draft2/errors,<br/>S, vocab"]
  Progress["DailyTaskProgress<br/>doneTaskIds"] --> Merge["mergeTaskProgress"]
  Tasks --> Merge --> Dashboard["dashboard.tasks"]
```

Evidence: `apps/web-vue/src/services/privateStudyPlan.ts:59`, `apps/web-vue/src/services/contentLibrary.ts:85`, `apps/web-vue/src/services/privateStudyPlan.ts:124`.

## Data Flow: Writing AI Scoring

```mermaid
sequenceDiagram
  participant Page as writing.vue / Writing store
  participant Service as scoring.ts
  participant Fn as score-writing Edge Function
  participant Auth as Supabase Auth
  participant RPC as claim/finish_ai_request
  participant DeepSeek as DeepSeek API
  participant Gemini as Gemini API
  participant Cal as @ielts/scoring calibrator
  participant DB as writing_attempts + study_sessions

  Page->>Service: scoreWritingWithAI(essay, prompt, taskType, previousDraft?)
  Service->>Service: require configured Supabase and active session
  Service->>Fn: supabase.functions.invoke("score-writing")
  Fn->>Auth: /auth/v1/user from bearer token
  Fn->>RPC: claim_ai_request(skill W, provider/model)
  Fn->>DeepSeek: primary writing scoring
  alt DeepSeek fails or unavailable
    Fn->>Gemini: fallback writing scoring
  end
  Fn->>Cal: parse JSON, detect limiting features, calibrate score
  Fn->>RPC: finish_ai_request(success/error)
  Fn-->>Service: RubricResult
  Service-->>Page: result with source="ai"
  Page->>DB: saveWritingAttempt()
  Page->>DB: logStudySession()
```

Evidence: frontend service `apps/web-vue/src/services/scoring.ts:9`, store submission `apps/web-vue/src/stores/writing.ts:138`, Edge Function entry `supabase/functions/score-writing/index.ts:94`, provider loop `supabase/functions/score-writing/index.ts:220`, calibration `supabase/functions/score-writing/index.ts:467`, quota RPC `supabase/functions/score-writing/index.ts:659`, logging RPC `supabase/functions/score-writing/index.ts:701`.

## Data Flow: Speaking AI Scoring

```mermaid
sequenceDiagram
  participant Page as speaking.vue / Speaking store
  participant Audio as audioEncoding.ts
  participant Service as speakingScoring.ts
  participant Fn as score-speaking Edge Function
  participant Auth as Supabase Auth
  participant RPC as claim/finish_ai_request
  participant Gemini as Gemini native audio API
  participant Cal as @ielts/scoring calibrator
  participant DB as speaking_attempts + study_sessions

  Page->>Service: scoreSpeakingWithAI(blob, duration, part, topic, prompts)
  Service->>Audio: convertBlobToWav + blobToBase64
  Service->>Fn: supabase.functions.invoke("score-speaking")
  Fn->>Auth: /auth/v1/user from bearer token
  Fn->>RPC: claim_ai_request(skill S)
  Fn->>Gemini: audio + examiner prompt
  Fn->>Cal: parse transcript/rubric, cap short recordings, calibrate
  Fn->>RPC: finish_ai_request(success/error)
  Fn-->>Service: SpeakingRubricResult
  Service-->>Page: transcript + rubric + source="ai"
  Page->>DB: saveSpeakingAttempt()
  Page->>DB: logStudySession()
```

Evidence: frontend service `apps/web-vue/src/services/speakingScoring.ts:17`, audio preparation `apps/web-vue/src/services/speakingScoring.ts:35`, store call `apps/web-vue/src/stores/speaking.ts:142`, Edge Function entry `supabase/functions/score-speaking/index.ts:79`, Gemini call `supabase/functions/score-speaking/index.ts:197`, calibration `supabase/functions/score-speaking/index.ts:334`.

## Data Flow: Objective Listening/Reading Scoring

```mermaid
flowchart TB
  Page["diagnostic/listening/reading pages"] --> Obj["objectiveAnswerKeys service"]
  Obj --> Mode{"import.meta.env.DEV?"}
  Mode -->|yes| Local["objectiveAnswerKeys.local<br/>src/content answer keys"]
  Mode -->|no| Remote["ielts-objective Edge Function"]
  Local --> Normalize["isIeltsAnswerCorrect<br/>NFKC normalize, casing,<br/>punctuation/plural handling"]
  Remote --> Auth["require signed-in user"]
  Remote --> KeyBuild["server-side generated answer keys"]
  KeyBuild --> Normalize
  Normalize --> Result["correct, total,<br/>optional reviewQuestions,<br/>source local/remote"]
```

Evidence: service branch `apps/web-vue/src/services/objectiveAnswerKeys.ts:67`, local implementation `apps/web-vue/src/services/objectiveAnswerKeys.local.ts:12`, Edge Function score path `supabase/functions/ielts-objective/index.ts:296`, answer normalization `supabase/functions/ielts-objective/index.ts:435`.

## Data Flow: Full Mock Exam

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> running: startMock()
  running --> Listening: activate L
  Listening --> Reading: completeCurrentModule("L")
  Reading --> Writing: completeCurrentModule("R")
  Writing --> Speaking: completeCurrentModule("W")
  Speaking --> score_entry: completeCurrentModule("S")
  score_entry --> submitted: submitDraftResult(scores, weaknesses)
  submitted --> idle: resetMock()

  state running {
    [*] --> ActiveModule
    ActiveModule --> Snapshot: snapshotSkillModule()
    Snapshot --> localStorage: persistMock()
    localStorage --> ActiveModule: restoreMock()
  }
```

The `mockExam` store owns the cross-module sequence and delegates each module setup to the skill-specific stores:

| Skill | Store configured | Mock shape |
| --- | --- | --- |
| L | `useListeningStore().configureSession('mock', [1,2,3,4])` | Full listening, four sections |
| R | `useReadingStore().configureSession('mock', [1,2,3])` | Full reading, three passages |
| W | `useWritingStore().configureSession('mock', ['task1','task2'])` | Task 1 + Task 2 |
| S | `useSpeakingStore().configureSession('mock', [1,2,3])` | Parts 1, 2, 3 |

Evidence: module definitions `apps/web-vue/src/stores/mockExam.ts:31`, orchestration `apps/web-vue/src/stores/mockExam.ts:65`, skill configuration `apps/web-vue/src/stores/mockExam.ts:180`, snapshot/restore `apps/web-vue/src/stores/mockExam.ts:187`, `apps/web-vue/src/stores/mockExam.ts:269`, page persistence `apps/web-vue/src/pages/mock-tests.vue:219`.

## Supabase Backend Architecture

```mermaid
flowchart TB
  Client["Supabase JS client"] --> Auth["Auth"]
  Client --> DirectTables["Direct table read/write<br/>profile, progress, flashcards,<br/>attempts, error logs"]
  Client --> UserRPC["Authenticated RPC<br/>study session, mock result,<br/>stats, reward, repair"]
  Client --> Edge["Edge Functions"]

  Edge --> Verify["Verify bearer token via /auth/v1/user"]
  Edge --> ServiceRPC["Service-role RPC<br/>claim_ai_request / finish_ai_request"]
  Edge --> Providers["DeepSeek / Gemini"]
  ServiceRPC --> AIRequestLogs["ai_request_logs"]
  UserRPC --> Tables["Postgres tables"]
  DirectTables --> RLS["RLS policies"]
  Tables --> RLS
```

### Database tables

| Table | Created / altered in | Main purpose | Access model |
| --- | --- | --- | --- |
| `private_profiles` | `supabase/migrations/202605170001_private_ielts_schema.sql:1` | learner name, bands, exam date, study blocks, weak skills | owner RLS |
| `daily_progress` | `supabase/migrations/202605170001_private_ielts_schema.sql:15` | daily completed task IDs | owner RLS |
| `error_logs` | `supabase/migrations/202605170001_private_ielts_schema.sql:25` | skill-specific review/error records | owner RLS |
| `study_sessions` | `supabase/migrations/202605170001_private_ielts_schema.sql:35` | study duration and XP events | later write-gated behind RPC |
| `writing_attempts` | `supabase/migrations/202605170001_private_ielts_schema.sql:45` | writing prompt/drafts/rubric | owner RLS |
| `flashcards` | `supabase/migrations/202605170002_learning_infra.sql:1` | user-scoped SRS cards | owner RLS |
| `speaking_attempts` | `supabase/migrations/202605170002_learning_infra.sql:25` | speaking recordings metadata/transcript/rubric | owner RLS |
| `ai_request_logs` | `supabase/migrations/202605170002_learning_infra.sql:40` | AI quota, status, latency, provider/model | readable by owner, writes via service-role RPC |
| `mock_results` | `supabase/migrations/202605250001_mock_results.sql:1` | completed full-mock bands and weaknesses | later write-gated behind RPC |
| `cash_reward_claims` | `supabase/migrations/202605260001_rewards_and_streak_repairs.sql:1` | claimed streak rewards | owner select, inserts through RPC |
| `streak_repairs` | `supabase/migrations/202605260001_rewards_and_streak_repairs.sql:13` | one-day streak repair records | owner select, inserts through RPC |

### Database RPCs

| RPC | Location | Called by | Purpose |
| --- | --- | --- | --- |
| `is_valid_ielts_scores` | `supabase/migrations/202605250003_secure_real_data_flows.sql:29` | SQL constraints | Validate L/R/W/S/overall JSON band object |
| `record_study_session` | `supabase/migrations/202605250003_secure_real_data_flows.sql:76` | `dataService.logStudySession` | Idempotent authenticated study-session insert |
| `record_mock_result` | `supabase/migrations/202605250003_secure_real_data_flows.sql:126` | `dataService.saveMockResult` | Idempotent mock result insert + study session |
| `get_learning_stats` | `supabase/migrations/202605270001_finalize_audit_repairs.sql:79` | `dataService.fetchLearningStats` | Aggregate XP, streaks, attempts, reviews, rewards, repairs |
| `claim_ai_request` | `supabase/migrations/202605270001_finalize_audit_repairs.sql:7` | Edge Functions only | Daily limit/cooldown/duplicate guard for AI calls |
| `finish_ai_request` | `supabase/migrations/202605250003_secure_real_data_flows.sql:309` | Edge Functions only | Final AI request status/latency/error logging |
| `expected_cash_reward_amount` | `supabase/migrations/202605270001_finalize_audit_repairs.sql:180` | reward RPC | Validate reward schedule |
| `record_reward_claim` | `supabase/migrations/202605260001_rewards_and_streak_repairs.sql:152` | `dataService.recordRewardClaim` | Insert reward claim if milestone and daily completion are valid |
| `record_streak_repair` | `supabase/migrations/202605260001_rewards_and_streak_repairs.sql:213` | `dataService.recordStreakRepair` | Insert repair record for yesterday only |

### Edge Functions

| Function | Location | Request | Providers / backend calls | Response |
| --- | --- | --- | --- | --- |
| `score-writing` | `supabase/functions/score-writing/index.ts:94` | essay, prompt, taskType, requestId, optional previousDraft | Auth check, `claim_ai_request`, DeepSeek primary, Gemini fallback, local calibration, `finish_ai_request` | `RubricResult` |
| `score-speaking` | `supabase/functions/score-speaking/index.ts:79` | base64 WAV/audio, mimeType, duration, part, topic, prompts | Auth check, `claim_ai_request`, Gemini audio scoring, local calibration, `finish_ai_request` | `SpeakingRubricResult` |
| `ielts-objective` | `supabase/functions/ielts-objective/index.ts:225` | action `score`, skill L/R, contentId, answers, includeReview | Auth check, generated answer keys | objective score and optional review questions |
| `ai-health` | `supabase/functions/ai-health/index.ts:19` | requestId generated server-side | Auth check, health-specific quota, Gemini tiny request, AI log | provider/model/latency status |
| `_shared/ieltsExaminer` | `supabase/functions/_shared/ieltsExaminer.ts:1` | re-export | Shares `packages/ielts-scoring` with functions | scoring instructions/calibration exports |

## Scoring Package

`packages/ielts-scoring` is a shared TypeScript package imported by Edge Functions through `_shared/ieltsExaminer.ts` and aliased into the frontend by Vite.

```mermaid
flowchart LR
  Descriptors["IELTS public descriptor logic"] --> Instructions["buildWritingExaminerInstructions<br/>buildSpeakingExaminerInstructions"]
  ModelJSON["Provider JSON response"] --> Limiting["detectWritingLimitingFeatures<br/>detectSpeakingLimitingFeatures"]
  Criteria["criterion scores"] --> Calibrate["calibrateWritingScore<br/>calibrateSpeakingScore"]
  Limiting --> Calibrate
  Calibrate --> Result["predictedScore, scoreRange,<br/>confidence, limitingFeatures,<br/>bandRationale, rubricVersion"]
```

Key exports:

| Export | Location | Role |
| --- | --- | --- |
| `IELTS_SCORING_RUBRIC_VERSION` | `packages/ielts-scoring/src/index.ts:1` | Stable rubric/calibration version tag |
| `buildWritingExaminerInstructions` | `packages/ielts-scoring/src/index.ts:73` | Prompt instructions for writing model output |
| `buildSpeakingExaminerInstructions` | `packages/ielts-scoring/src/index.ts:87` | Prompt instructions for speaking model output |
| `detectWritingLimitingFeatures` | `packages/ielts-scoring/src/index.ts:98` | Deterministic caps for no/short/underlength/list/prompt-overlap writing |
| `detectSpeakingLimitingFeatures` | `packages/ielts-scoring/src/index.ts:173` | Deterministic caps for no/very short/short speaking |
| `calibrateWritingScore` | `packages/ielts-scoring/src/index.ts:213` | Conservative writing calibration |
| `calibrateSpeakingScore` | `packages/ielts-scoring/src/index.ts:225` | Conservative speaking calibration |
| `roundBand` | `packages/ielts-scoring/src/index.ts:312` | Half-band clamping |

## Content Architecture

```mermaid
flowchart TB
  subgraph AppContent["apps/web-vue/src/content"]
    Writing["writing.ts<br/>writingPrompts"]
    Speaking["speaking.ts<br/>speakingCueSets"]
    Reading["reading.ts<br/>readingPassages"]
    Listening["listening.ts<br/>listeningSections"]
    Vocab["vocabulary.ts<br/>800 vocabularyChunks"]
    RKeys["readingObjective.local.ts"]
    LKeys["listeningObjective.local.ts<br/>answer keys + playback scripts"]
  end

  subgraph RootContent["root content"]
    FlashJson["content/flashcards/default.json"]
    LessonJson["content/lessons/writing/sample-task2.json"]
    SourceIndex["content/source-index/ielts-source-index.json"]
  end

  AppContent --> ContentLibrary["contentLibrary exports"]
  RootContent --> Scripts["source-index crawler / fixtures"]
  ContentLibrary --> Stores["Practice stores + diagnostic"]
```

Content evidence:

| Content | Location | Detail |
| --- | --- | --- |
| Listening sections | `apps/web-vue/src/content/listening.ts:66` | Generated by scenario/variant combinations |
| Listening answer keys | `apps/web-vue/src/content/listeningObjective.local.ts:100` | Generated local answer-key map |
| Listening playback scripts | `apps/web-vue/src/content/listeningObjective.local.ts:123` | Generated local playback script map |
| Reading passages | `apps/web-vue/src/content/reading.ts:111` | Generated by topic/variant combinations |
| Reading answer keys | `apps/web-vue/src/content/readingObjective.local.ts:82` | Generated local answer-key map |
| Writing prompts | `apps/web-vue/src/content/writing.ts:25` | Task 1 / Task 2 prompt pool |
| Speaking cue sets | `apps/web-vue/src/content/speaking.ts:87` | Parts 1/2/3 cue-card pool |
| Vocabulary chunks | `apps/web-vue/src/content/vocabulary.ts:38` | `Array.from({ length: 800 })` generated chunks |
| Source registry | `apps/web-vue/src/services/contentLibrary.ts:37` | External source metadata and license-use policy |

The repo documents a strict rule: unlicensed IELTS resources are source-index only and must not be copied into the app. See `docs/external-ielts-sources.md`.

## Configuration and Environment

### Frontend environment

| Variable | Used at | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `apps/web-vue/src/lib/supabase.ts:5` | Browser Supabase URL |
| `VITE_SUPABASE_ANON_KEY` | `apps/web-vue/src/lib/supabase.ts:6` | Browser publishable/anon key |
| `VITE_ROUTER_MODE` | `apps/web-vue/src/router/index.ts:119` | `web` for history mode, otherwise hash mode |

### Edge Function secrets / server environment

| Variable | Used at | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Edge auth/RPC helpers | Supabase API base URL |
| `SUPABASE_ANON_KEY` | Edge auth helpers | Validates bearer token through Auth API |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge RPC helpers | Calls quota/logging RPCs |
| `GEMINI_API_KEY` | speaking, health, writing fallback | Gemini provider key |
| `DEEPSEEK_API_KEY` | writing | DeepSeek provider key |
| `DEEPSEEK_MODEL` | `score-writing` | Defaults to `deepseek-v4-pro` |
| `WRITING_GEMINI_FALLBACK_MODEL` / `GEMINI_MODEL` | `score-writing` | Writing fallback model |
| `SPEAKING_GEMINI_MODEL` / `GEMINI_MODEL` | `score-speaking` | Speaking model |
| `GEMINI_HEALTH_MODEL` | `ai-health` | Health check model |
| `AI_DAILY_LIMIT_PER_SKILL` | writing/speaking functions | Daily per-skill AI call cap |
| `AI_COOLDOWN_SECONDS` | writing/speaking functions | Per-skill cooldown |
| `AI_HEALTH_DAILY_LIMIT` | health function | Health-call cap |
| `AI_HEALTH_COOLDOWN_SECONDS` | health function | Health-call cooldown |

Deployment docs explicitly say only `VITE_` variables belong in EdgeOne frontend variables; provider and service-role secrets must stay in Supabase Edge Function secrets.

## Deployment Architecture

```mermaid
flowchart LR
  Repo["GitHub / repository root"] --> EdgeOne["EdgeOne Pages"]
  Repo --> Vercel["Vercel-compatible static app"]
  EdgeOne --> Build["cd apps/web-vue && npm run build"]
  Vercel --> Build
  Build --> Dist["apps/web-vue/dist"]
  Dist --> Static["Static app shell, JS, CSS, assets"]
  Static --> Supabase["Supabase Auth/PostgREST/Edge Functions"]
```

| Deployment file | Role |
| --- | --- |
| `edgeone.json` | EdgeOne install/build/output config, Node version, asset cache headers, security headers |
| `EDGEONE_DEPLOYMENT.md` | Production URL, build settings, required frontend env vars, backend-secret warning |
| `apps/web-vue/vercel.json` | SPA rewrite to `/index.html` |
| `apps/web-vue/public/_redirects` | Netlify-style SPA redirect |

## Test and Validation Infrastructure

| Test area | Files / command | Coverage intent |
| --- | --- | --- |
| Unit/component tests | `apps/web-vue/src/**/*.test.ts`, `npm run test` | Stores, services, key pages/components |
| E2E smoke | `apps/web-vue/e2e/smoke.spec.ts`, `npm run test:e2e` | Browser route smoke checks |
| Type checking | `npm run typecheck` | Vue + TypeScript static correctness |
| Build | `npm run build` | Production bundle correctness |
| AI scoring eval | `scripts/eval-ai-scoring.ts` | Deno harness for labelled writing/speaking scoring fixtures |
| Source crawler | `scripts/crawl-ielts-source-index.mjs` | Metadata-only source index generation |

`apps/web-vue/package.json:6` defines the standard scripts. The app uses Vitest, Vue Test Utils, happy-dom, Playwright, vue-tsc, and Vite.

## Important Design Decisions and Gotchas

1. The app is auth-protected by default. Only `/login` has `publicOnly`; all other routes require auth metadata.
2. Supabase configuration is optional at runtime only in the sense that the client can be `null`; AI scoring and cloud data calls throw explicit configuration/login errors when required.
3. Local dev objective scoring uses bundled answer keys; production objective scoring uses the `ielts-objective` Edge Function.
4. Writing AI scoring is provider-redundant: DeepSeek primary, Gemini fallback. Speaking is Gemini audio-only.
5. AI call throttling is enforced server-side through `claim_ai_request`, not by frontend-only timers.
6. `mockExam` is the cross-store coordinator. It snapshots the active skill store into localStorage and restores interrupted modules.
7. `study_sessions`, `mock_results`, `ai_request_logs`, reward claims, and repair records are progressively moved behind RPCs/grants rather than free table writes.
8. Reading/listening content is app-local and original/generated; unlicensed external IELTS material is not embedded.
9. Hash routing is the intended EdgeOne production mode (`VITE_ROUTER_MODE=hash`) to avoid refresh/rewrite problems.
10. README architecture text is stale in places: it says backend integration is future-phase, but current code has Supabase Auth, DB, RPC, and Edge Functions.

## Verification Notes

This document was produced after reading the repository with `rg --files`, targeted `rg -n` line-reference searches, and direct file reads of the app entry points, router, stores, services, scoring package, Supabase functions, SQL migrations, docs, deployment config, and scripts.

Suggested ongoing checks after architecture changes:

```powershell
cd apps\web-vue
npm run typecheck
npm run test
npm run build
```

Run Playwright smoke checks when route/UI structure changes:

```powershell
cd apps\web-vue
npm run test:e2e
```
