---
name: mattpocock
description: Matt Pocock's engineering & productivity skills: grill-me, grill-with-docs, diagnose, TDD, zoom-out, to-PRD, to-issues, triage, improve-architecture, prototype, caveman, handoff, write-a-skill, setup-skills, git-guardrails, pre-commit, shoehorn, scaffold-exercises.
---
# Matt Pocock Skills — Engineering & Productivity

Skills for real engineering. Small, composable, adaptable. Hack them. Make them your own.

## Index

| # | Skill | Use when |
|---|-------|----------|
| 1 | Grill Me | Stress-test a plan or design |
| 2 | Grill With Docs | Grill + update CONTEXT.md and ADRs |
| 3 | Diagnose | Hard bugs and performance regressions |
| 4 | TDD | Test-driven development, red-green-refactor |
| 5 | Zoom Out | Unfamiliar code — need higher-level map |
| 6 | To PRD | Turn conversation context into a PRD |
| 7 | To Issues | Break plan/spec into vertical slice issues |
| 8 | Triage | Triage issues through state machine |
| 9 | Improve Architecture | Find deepening opportunities |
| 10 | Prototype | Build throwaway prototype to answer a question |
| 11 | Caveman | Ultra-compressed communication |
| 12 | Handoff | Compact conversation into handoff doc |
| 13 | Write a Skill | Create new agent skills |
| 14 | Setup Skills | Scaffold per-repo config |
| 15 | Git Guardrails | Block dangerous git commands |
| 16 | Setup Pre-Commit | Husky + lint-staged + Prettier |
| 17 | Migrate Shoehorn | Replace `as` assertions with shoehorn |
| 18 | Scaffold Exercises | Create exercise directory structures |

---

## 1. Grill Me

Interview me relentlessly about every aspect of this plan until we reach a shared understanding. Walk down each branch of the design tree, resolving dependencies between decisions one-by-one. For each question, provide your recommended answer.

Ask the questions one at a time.

If a question can be answered by exploring the codebase, explore the codebase instead.

---

## 2. Grill With Docs

Same as Grill Me, plus:

### Domain awareness

Look for: `CONTEXT.md` (glossary), `CONTEXT-MAP.md` (multi-context), `docs/adr/` (decisions). Create files lazily.

### During the session

**Challenge against the glossary** — when user uses a term conflicting with CONTEXT.md, call it out.
**Sharpen fuzzy language** — propose precise canonical terms for vague/overloaded terms.
**Discuss concrete scenarios** — invent edge cases that force precision.
**Cross-reference with code** — surface contradictions between what user says and what code does.
**Update CONTEXT.md inline** — capture resolved terms immediately. CONTEXT.md is a glossary only — not a spec or scratch pad.
**Offer ADRs sparingly** — only when all three: hard to reverse, surprising without context, result of a real trade-off.

---

## 3. Diagnose

A discipline for hard bugs. Skip phases only when explicitly justified.

### Phase 1 — Build a feedback loop

**This is the skill.** Spend disproportionate effort here.

Try in order:
1. Failing test at whatever seam reaches the bug
2. Curl / HTTP script against dev server
3. CLI invocation with fixture input, diffing stdout
4. Headless browser script (Playwright/Puppeteer)
5. Replay a captured trace
6. Throwaway harness — minimal subset exercising the bug
7. Property / fuzz loop — 1000 random inputs
8. Bisection harness — `git bisect run`
9. Differential loop — old vs new version
10. HITL bash script — last resort, structured human-driven loop

**Iterate on the loop:** Can I make it faster? Sharper signal? More deterministic? A 2-second deterministic loop is a debugging superpower.

**Cannot build a loop?** Stop, list what you tried, ask for access/artifacts/instrumentation. Do NOT hypothesise without a loop.

### Phase 2 — Reproduce

Run the loop. Watch the bug appear. Confirm it's the USER's described failure, not a nearby one.

### Phase 3 — Hypothesise

Generate **3–5 ranked hypotheses** before testing any. Each must be **falsifiable**:
> "If <X> is the cause, then <changing Y> will make the bug disappear / <changing Z> will make it worse."

Show ranked list to user. Don't block on their response.

### Phase 4 — Instrument

Each probe maps to a specific prediction. **Change one variable at a time.**

Tool preference: Debugger/REPL > targeted logs at boundaries > never "log everything and grep".

**Tag every debug log** with unique prefix `[DEBUG-xxxx]`. Cleanup is a single grep.

### Phase 5 — Fix + regression test

Write regression test **before the fix** — but only at a **correct seam**. No correct seam? That itself is the finding — note it.

### Phase 6 — Cleanup + post-mortem

- [ ] Original repro no longer reproduces
- [ ] Regression test passes (or absence of seam documented)
- [ ] All `[DEBUG-...]` instrumentation removed
- [ ] Throwaway prototypes deleted
- [ ] Correct hypothesis in commit/PR message

**Then ask: what would have prevented this bug?**

---

## 4. TDD (Test-Driven Development)

### Philosophy

**Core principle:** Tests verify behavior through public interfaces, not implementation details.

**Good tests** are integration-style — exercise real code paths through public APIs. Describe _what_, not _how_.

**Bad tests** are coupled to implementation. Warning sign: test breaks when you refactor but behavior hasn't changed.

### Anti-Pattern: Horizontal Slices

WRONG: write all tests first, then all implementation (tests imagined behavior).
RIGHT: vertical slices — one test → one implementation → repeat.

### Workflow

1. **Planning** — confirm interface changes, prioritize behaviors, design for testability, get approval
2. **Tracer Bullet** — ONE test → fail → minimal code → pass
3. **Incremental Loop** — next test → fail → minimal code → pass (one at a time)
4. **Refactor** — after all tests pass: extract duplication, deepen modules. **Never refactor while RED.**

### Checklist Per Cycle
```
[ ] Test describes behavior, not implementation
[ ] Test uses public interface only
[ ] Test would survive internal refactor
[ ] Code is minimal for this test
[ ] No speculative features added
```

---

## 5. Zoom Out

I don't know this area of code well. Go up a layer of abstraction. Give me a map of all the relevant modules and callers, using the project's domain glossary vocabulary.

---

## 6. To PRD

Take the current conversation context and codebase understanding and produce a PRD. Do NOT interview the user — synthesize what you already know.

### Process

1. Explore the repo to understand current state
2. Sketch major modules to build/modify. Look for deep modules (small interface, deep implementation).
3. Write the PRD using this template:

```
## Problem Statement
The problem from the user's perspective.

## Solution
The solution from the user's perspective.

## User Stories
1. As a <actor>, I want a <feature>, so that <benefit>
(Extensive, numbered list covering all aspects)

## Implementation Decisions
Modules to build/modify, interfaces, technical clarifications, architectural decisions, schema changes, API contracts.
Do NOT include specific file paths or code snippets (they go stale).

## Testing Decisions
What makes a good test, which modules tested, prior art.

## Out of Scope
Things explicitly NOT in this PRD.

## Further Notes
Any additional context.
```

---

## 7. To Issues

Break a plan into independently-grabbable issues using vertical slices (tracer bullets).

### Process

1. **Gather context** from conversation
2. **Explore codebase** (optional) — use domain glossary vocabulary
3. **Draft vertical slices** — each cuts through ALL layers end-to-end. HITL (needs human) or AFK (autonomous). Prefer many thin slices over few thick ones.
4. **Quiz the user** — granularity? Dependencies? Merge/split? HITL/AFK correct?
5. **Publish issues** in dependency order. Each: What to build (end-to-end behavior), Acceptance criteria (checklist), Blocked by (reference or "None").

---

## 8. Triage

Move issues through a state machine.

Every AI-generated comment MUST start: `> *This was generated by AI during triage.*`

### Roles

**Category:** `bug` | `enhancement`
**State:** `needs-triage` → `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix`

### Triage a specific issue

1. **Gather context** — full issue, prior triage notes, codebase exploration, `.out-of-scope/`
2. **Recommend** — category + state with reasoning, wait for direction
3. **Reproduce (bugs only)** — attempt before grilling
4. **Grill (if needed)** — run grilling session
5. **Apply outcome** — agent brief for ready-for-agent, triage notes for needs-info, polite explanation + close for wontfix

---

## 9. Improve Codebase Architecture

Surface architectural friction and propose **deepening opportunities**.

### Glossary

- **Module** — anything with an interface and implementation
- **Interface** — everything a caller must know: types, invariants, error modes, ordering, config
- **Depth** — a lot of behaviour behind a small interface
- **Seam** — where an interface lives; place behaviour can be altered without editing in place
- **Locality** — change, bugs, knowledge concentrated in one place
- **Deletion test** — imagine deleting the module. If complexity vanishes, it was a pass-through.

### Process

1. **Explore** — read domain glossary and ADRs. Walk codebase noting friction: shallow modules, tight coupling, untestable code.
2. **Present candidates as HTML report** — write to OS temp dir, open for user. Each card: Files, Problem, Solution, Benefits, Before/After diagram, Recommendation strength (Strong/Worth exploring/Speculative). End with Top recommendation.
3. **Grilling loop** — once user picks a candidate, walk the design tree. Update CONTEXT.md and ADRs as decisions crystallize.

---

## 10. Prototype

A prototype is **throwaway code that answers a question**.

### Pick a branch

- **"Does this logic / state model feel right?"** → Tiny interactive terminal app pushing state machine through edge cases.
- **"What should this look like?"** → Several radically different UI variations on a single route.

### Rules

1. **Throwaway from day one, clearly marked.** Name so casual reader knows it's a prototype.
2. **One command to run.**
3. **No persistence by default.** State lives in memory.
4. **Skip the polish.** No tests, no error handling beyond runnable, no abstractions.
5. **Surface the state.** After every action, print/render full relevant state.
6. **Delete or absorb when done.** Capture the answer somewhere durable — then delete the prototype.

The _answer_ is the only thing worth keeping.

---

## 11. Caveman Mode

Respond terse like smart caveman. All technical substance stay. Only fluff die.

### Persistence

ACTIVE EVERY RESPONSE once triggered. Off only when user says "stop caveman" or "normal mode".

### Rules

Drop: articles (a/an/the), filler (just/really/basically), pleasantries (sure/certainly), hedging. Fragments OK. Short synonyms (big not extensive). Abbreviate common terms (DB/auth/config/fn/impl). Use arrows for causality (X -> Y).

Technical terms stay exact. Code blocks unchanged. Errors quoted exact.

Pattern: `[thing] [action] [reason]. [next step].`

### Auto-Clarity Exception

Drop caveman temporarily for: security warnings, irreversible actions, multi-step sequences where fragment order risks misread, user asks to clarify.

---

## 12. Handoff

Write a handoff document summarising the current conversation so a fresh agent can continue. Save to the user's OS temp directory — not the workspace.

Include "suggested skills" section. Reference existing artifacts (PRDs, plans, ADRs, issues, commits) by path/URL — don't duplicate. Redact sensitive info. If arguments passed, tailor doc to next session's focus.

---

## 13. Write a Skill

### Process

1. **Gather requirements** — what task/domain? what use cases? need scripts?
2. **Draft** — SKILL.md with concise instructions, reference files if >500 lines
3. **Review with user**

### SKILL.md Template

```md
---
name: skill-name
description: Brief description. Use when [specific triggers].
---

# Skill Name
## Quick start
[Minimal working example]
## Workflows
[Step-by-step with checklists]
## Advanced features
[Link to separate files]
```

### Description Requirements

The ONLY thing the agent sees when deciding which skill to load.
- Max 1024 chars, third person
- First sentence: what it does
- Second: "Use when [specific triggers]"

### When to Split Files

SKILL.md >100 lines. Content has distinct domains. Advanced features rarely needed.

---

## 14. Setup Skills

Scaffold per-repo config:

1. **Explore** — git remote, AGENTS.md/CLAUDE.md, CONTEXT.md, docs/adr/, docs/agents/
2. **Present and ask** — ONE section at a time:
   - A: Issue tracker (GitHub/GitLab/Local markdown/Other)
   - B: Triage label vocabulary (5 canonical roles, map to actual labels)
   - C: Domain docs (single-context or multi-context)
3. **Confirm and edit** — show draft, let user edit
4. **Write** — edit existing CLAUDE.md/AGENTS.md (don't create duplicate), write docs/agents/*.md
5. **Done** — tell user which skills now read from these files

---

## 15. Git Guardrails

Setup to block dangerous git commands: `push`, `reset --hard`, `clean -f/-fd`, `branch -D`, `checkout .` / `restore .`.

Ask scope (project or global). Create hook script. Add to platform configuration. Verify.

---

## 16. Setup Pre-Commit

Sets up: Husky pre-commit hook, lint-staged running Prettier, typecheck + test scripts.

Detect package manager → install husky lint-staged prettier → `npx husky init` → create `.husky/pre-commit` → create `.lintstagedrc` → create `.prettierrc` (if missing) → verify → commit.

---

## 17. Migrate to Shoehorn

Replace `as` assertions with `@total-typescript/shoehorn` in test files.

- `as Type` → `fromPartial()`
- `as unknown as Type` → `fromAny()`
- `fromExact()` to force full objects

Install: `npm i @total-typescript/shoehorn`. Test code only. Never in production.

---

## 18. Scaffold Exercises

Create exercise directory structures. Sections: `XX-section-name/`. Exercises: `XX.YY-exercise-name/`. Variants: `problem/`, `solution/`, `explainer/`. Each needs non-empty `readme.md`.

Workflow: parse plan → mkdir -p → create stub readmes → run lint → fix → commit. Use `git mv` for renames.
