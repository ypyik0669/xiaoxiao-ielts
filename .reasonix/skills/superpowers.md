---
name: superpowers
description: Complete software development methodology: brainstorming, TDD, systematic debugging, verification, writing/executing plans, subagent-driven dev, code review, finishing branches, git worktrees, parallel agents, skill writing.
---
# Superpowers — Complete Development Methodology

A composable software development methodology. Skills activate when relevant — mandatory workflows, not suggestions.

## Index

| # | Skill | Use when |
|---|-------|----------|
| 1 | Brainstorming | Before any creative work — explores intent, requirements, design |
| 2 | Test-Driven Development | Implementing any feature or bugfix |
| 3 | Systematic Debugging | Any bug, test failure, or unexpected behavior |
| 4 | Verification Before Completion | About to claim work is complete |
| 5 | Writing Plans | Have spec/requirements for multi-step task |
| 6 | Executing Plans | Have written implementation plan, executing in session |
| 7 | Subagent-Driven Development | Executing plans with independent tasks |
| 8 | Code Review | Completing tasks, major features, or before merge |
| 9 | Finishing a Branch | Implementation complete, tests pass |
| 10 | Git Worktrees | Starting feature work needing isolation |
| 11 | Parallel Agents | 2+ independent tasks without shared state |
| 12 | Writing Skills | Creating or editing skills |

---

## 1. Brainstorming Ideas Into Designs

**<HARD-GATE>** Do NOT invoke any implementation skill, write any code, or take any implementation action until you have presented a design and the user has approved it. **</HARD-GATE>**

### Anti-Pattern: "This Is Too Simple To Need A Design"

Every project goes through this process. A todo list, a single-function utility, a config change — all of them.

### Checklist (in order)

1. **Explore project context** — check files, docs, recent commits
2. **Ask clarifying questions** — one at a time, understand purpose/constraints/success criteria
3. **Propose 2-3 approaches** — with trade-offs and your recommendation
4. **Present design** — in sections scaled to their complexity, get user approval after each section
5. **Write design doc** — save to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` and commit
6. **Spec self-review** — quick inline check for placeholders, contradictions, ambiguity, scope
7. **User reviews written spec** — ask user to review the spec file before proceeding
8. **Transition to implementation** — invoke writing-plans (section 5 of this skill)

### Process

- **One question at a time** — don't overwhelm
- **Multiple choice preferred** — easier to answer than open-ended
- **YAGNI ruthlessly** — remove unnecessary features
- **Explore alternatives** — always propose 2-3 approaches before settling
- **Incremental validation** — present design, get approval before moving on
- **Be flexible** — go back and clarify when something doesn't make sense

### Design for isolation and clarity

Break the system into smaller units with one clear purpose, well-defined interfaces, independently testable. Can someone understand what a unit does without reading its internals?

### After the Design

Write the validated design to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`. Commit. Run spec self-review. Ask user to review the written spec before proceeding. Then transition to writing-plans.

---

## 2. Test-Driven Development (TDD)

### Iron Law
```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

Write code before the test? Delete it. Start over.
**No exceptions:** Don't keep it as "reference". Don't "adapt" it. Delete means delete.

### Red-Green-Refactor

**RED** — Write one minimal test showing what should happen. Clear name. Real code (no mocks unless unavoidable).
**Verify RED** — MANDATORY. Watch it fail. Confirm it fails for the expected reason (feature missing, not typos).
**GREEN** — Write simplest code to pass. Don't add features, refactor other code, or "improve" beyond the test.
**Verify GREEN** — MANDATORY. Watch it pass. Check other tests still pass.
**REFACTOR** — After green only: remove duplication, improve names, extract helpers. Keep tests green.

### Why Order Matters

Test-first forces you to see the test fail, proving it actually tests something. Tests written after code pass immediately — passing immediately proves nothing.

### Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Too simple to test" | Simple code breaks. Test takes 30 seconds. |
| "I'll test after" | Tests passing immediately prove nothing. |
| "Already manually tested" | Ad-hoc ≠ systematic. No record, can't re-run. |
| "Deleting X hours is wasteful" | Sunk cost fallacy. Keeping unverified code is technical debt. |
| "TDD will slow me down" | TDD faster than debugging. Pragmatic = test-first. |

### Red Flags — STOP and Start Over
Code before test. Test after implementation. Test passes immediately. "I already manually tested it." "Keep as reference" / "adapt existing code."

### Final Rule
```
Production code → test exists and failed first. Otherwise → not TDD.
```

---

## 3. Systematic Debugging

### Iron Law
```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

### The Four Phases

**Phase 1: Root Cause Investigation**
1. Read Error Messages Carefully — stack traces, line numbers, file paths, error codes
2. Reproduce Consistently — exact steps, every time?
3. Check Recent Changes — git diff, recent commits, new dependencies
4. Gather Evidence in Multi-Component Systems — add diagnostic instrumentation at each component boundary
5. Trace Data Flow — where does bad value originate? Trace backward until source

**Phase 2: Pattern Analysis**
1. Find Working Examples — similar working code in same codebase
2. Compare Against References — read reference implementation completely
3. Identify Differences — list every difference, however small

**Phase 3: Hypothesis and Testing**
1. Form Single Hypothesis — "I think X is the root cause because Y"
2. Test Minimally — smallest possible change, one variable at a time
3. Verify Before Continuing — did it work? No → new hypothesis
4. When You Don't Know — say "I don't understand X"

**Phase 4: Implementation**
1. Create Failing Test Case
2. Implement Single Fix — ONE change at a time
3. Verify Fix — test passes? no regressions?
4. If Fix Doesn't Work — count attempts. **3+ failures = question the architecture.**

### Red Flags
"Quick fix for now, investigate later." "Just try changing X and see if it works." "Add multiple changes, run tests." "It's probably X, let me fix that." "One more fix attempt" (when already tried 2+). ALL mean: STOP. Return to Phase 1.

---

## 4. Verification Before Completion

### Iron Law
```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

### The Gate Function

BEFORE claiming any status:
1. IDENTIFY: What command proves this claim?
2. RUN: Execute the FULL command (fresh, complete)
3. READ: Full output, check exit code, count failures
4. VERIFY: Does output confirm the claim? If NO: State actual status with evidence. If YES: State claim WITH evidence.
5. ONLY THEN: Make the claim.

### Common Failures

| Claim | Requires | Not Sufficient |
|-------|----------|----------------|
| Tests pass | Test command output: 0 failures | Previous run, "should pass" |
| Linter clean | Linter output: 0 errors | Partial check, extrapolation |
| Build succeeds | Build command: exit 0 | Linter passing |
| Bug fixed | Test original symptom: passes | Code changed |
| Requirements met | Line-by-line checklist | Tests passing |

### Red Flags — STOP
Using "should", "probably", "seems to". Expressing satisfaction before verification. About to commit/push/PR without verification.

---

## 5. Writing Plans

Write comprehensive implementation plans assuming the engineer has zero context and questionable taste.

### Bite-Sized Task Granularity

Each step is one action (2-5 minutes): "Write the failing test" → "Run to verify it fails" → "Implement minimal code to pass" → "Run tests to verify pass" → "Commit"

### Plan Document Header

```markdown
# [Feature Name] Implementation Plan

> **For agents:** Use subagent-driven-development (section 7) or executing-plans (section 6) to implement.

**Goal:** [One sentence]
**Architecture:** [2-3 sentences]
**Tech Stack:** [Key technologies]
```

### Task Structure

Each task: exact file paths, complete code in every step, exact commands with expected output, what to commit. DRY, YAGNI, TDD, frequent commits.

### No Placeholders

Never: "TBD", "TODO", "implement later", "Add appropriate error handling" (without specifics), "Write tests for the above" (without actual test code).

### Self-Review

After writing: spec coverage check (each requirement → a task?), placeholder scan, type consistency across tasks.

---

## 6. Executing Plans

### Process

1. **Load and Review Plan** — Read plan file, review critically, raise concerns before starting
2. **Execute Tasks** — Follow each step exactly, run verifications as specified
3. **Complete Development** — After all tasks: use finishing-a-branch (section 9)

### When to Stop

Hit a blocker (missing dependency, test fails, instruction unclear). Plan has critical gaps. You don't understand an instruction. Verification fails repeatedly. **Ask for clarification rather than guessing.**

---

## 7. Subagent-Driven Development

Execute plan by dispatching fresh subagent per task, with two-stage review after each: spec compliance first, then code quality.

**Core principle:** Fresh subagent per task + two-stage review = high quality, fast iteration.

**Continuous execution:** Do not pause between tasks. Only stop for: BLOCKED, ambiguity preventing progress, or all tasks complete.

### Process Per Task

1. Dispatch implementer subagent with full task text + context
2. If questions: answer clearly. If BLOCKED: assess (context? too large? plan wrong?)
3. After implementation: dispatch spec compliance reviewer
4. If issues: implementer fixes → re-review
5. After spec ✅: dispatch code quality reviewer
6. If issues: implementer fixes → re-review
7. Mark task complete → next task

### Never
Skip reviews. Proceed with unfixed issues. Start code quality review before spec compliance ✅. Move to next task while either review has open issues.

---

## 8. Code Review (Requesting & Receiving)

### Requesting

After completing tasks or before merge: get git SHAs, dispatch reviewer with description + requirements.

**Act on feedback:** Critical → fix immediately. Important → fix before proceeding. Minor → note for later. Push back if reviewer is wrong (with reasoning).

### Receiving

When receiving feedback:
1. READ without reacting
2. UNDERSTAND: restate in own words
3. VERIFY against codebase reality
4. EVALUATE: technically sound for THIS codebase?
5. RESPOND: technical acknowledgment or reasoned pushback
6. IMPLEMENT: one item at a time, test each

**NEVER:** "You're absolutely right!", "Great point!", performative agreement.

**Push back when:** Suggestion breaks existing functionality, reviewer lacks full context, violates YAGNI, technically incorrect for this stack. Use technical reasoning, not defensiveness.

---

## 9. Finishing a Development Branch

### Process

1. **Verify Tests** — Run test suite. Failures = stop.
2. **Detect Environment** — Normal repo or detached HEAD?
3. **Determine Base Branch** — `git merge-base HEAD main || git merge-base HEAD master`
4. **Present Options** — Normal: 4 options. Detached HEAD: 3 options.

**Options (normal repo):**
1. Merge to base branch locally
2. Push and create a Pull Request
3. Keep branch as-is
4. Discard this work (requires typed "discard" confirmation)

### Cleanup
Only for Options 1 & 4. Verify merge success before removing worktree.

---

## 10. Git Worktrees

### Process

**Step 0: Detect Existing Isolation.** If already in worktree → skip creation.

**Step 1: Create Isolated Workspace.**
- 1a. Native worktree tools (preferred) — use platform's native tool if available
- 1b. Git worktree fallback — only if no native tool. Priority: `.worktrees/` > `worktrees/` > `~/.config/superpowers/worktrees/<project>/`. Always verify directory is gitignored.

**Step 3: Project Setup** — Auto-detect: npm install, cargo build, pip install, etc.

**Step 4: Verify Clean Baseline** — Run tests. Failures = report + ask.

---

## 11. Dispatching Parallel Agents

**Core principle:** Dispatch one agent per independent problem domain. Let them work concurrently.

**Use when:** 3+ test files failing with different root causes. Multiple subsystems broken independently. No shared state.

**Don't use when:** Failures are related. Need full system context. Agents would interfere.

### Pattern

1. Identify independent domains
2. Create focused subagent tasks (specific scope, clear goal, constraints, expected output)
3. Dispatch in parallel using `explore` / `research`
4. Review and integrate — check for conflicts, run full suite

---

## 12. Writing Skills

**Writing skills IS TDD applied to process documentation.**

### Iron Law
```
NO SKILL WITHOUT A FAILING TEST FIRST
```

### TDD Mapping

| TDD | Skill Creation |
|-----|----------------|
| Test case | Pressure scenario with subagent |
| Production code | Skill document (SKILL.md) |
| RED | Agent violates rule without skill (baseline) |
| GREEN | Agent complies with skill present |
| REFACTOR | Close loopholes |

### Description Rule

Description = When to Use, NOT what the skill does. Descriptions that summarize workflow cause agents to skip reading the full skill.

```yaml
# ❌ BAD
description: Use when executing plans — dispatches subagent per task with code review
# ✅ GOOD
description: Use when executing implementation plans with independent tasks
```

### Bulletproofing
- Close every loophole explicitly — don't just state the rule, forbid specific workarounds
- Address "spirit vs letter" arguments: "Violating the letter of the rules is violating the spirit of the rules."
- Build rationalization table from baseline testing
- Create red flags list for self-checking

### Structure
```
skills/skill-name/
├── SKILL.md       # Main reference (required)
├── REFERENCE.md   # Heavy reference only (100+ lines)
└── scripts/       # Reusable tools
```

Name: letters, numbers, hyphens only. Description: third-person, "Use when..." format, triggering conditions only, max 1024 chars.
