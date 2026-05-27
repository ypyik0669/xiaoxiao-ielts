# 🔍 小小雅思（IELTS BandBoost）代码审计报告

> 审计范围：全仓库（`apps/web-vue/`、`supabase/`、`content/`、`docs/`、`scripts/`）
> 审计日期：2026-05-27

---

## 🐛 一、已确认的 Bug

### B1. `gamification.ts` — 遗留种子数据检测过于激进（会误删真实用户数据）

**文件**: `apps/web-vue/src/stores/gamification.ts:306-315`

`isLegacySeedStats()` 硬编码了一套特定的 demo 数据指纹（`totalXP=320`, `streak=7`, `bestStreak=12`, `draft2Count=4`...），如果用户恰好达到与之完全相同的数值组合，他们的游戏化数据会在 `normalizeStats()` 中被静默清空为 `emptyStats()`。

**建议**: 改用明确的版本标记（如在 localStorage 存一个 `schemaVersion` 字段）来识别旧数据，而非靠数值指纹。

---

### B2. `get_learning_stats` RPC — `retake_count` 统计口径错误

**文件**: `supabase/migrations/202605260001_rewards_and_streak_repairs.sql:67`

SQL 中 `retake_count` 的计算是：
```sql
coalesce((select count(*)::integer from public.speaking_attempts ...), 0) as retake_count
```

它统计的是**所有口语录音次数**，但前端 `gamification.ts` 中 `retakeCount` 仅当 action 为 `'complete_retake'`（重录）时才递增。两者语义不一致 —— 数据库统计的是总录音数，前端统计的是重录数。从用户档案页看，标签写的是"口语重录"，所以 SQL 端的计数会膨胀。

**建议**: 要么把 SQL 改为统计真正的重录（需要额外字段标记），要么把前端标签改为"口语录音"。

---

### B3. 数据库迁移中存在两版 `claim_ai_request` 和 `get_learning_stats`（顺序依赖风险）

**文件**:
- `supabase/migrations/202605250003_secure_real_data_flows.sql`（定义 `claim_ai_request`，`skill in ('W', 'S')`；定义 `get_learning_stats`，无 rewards 字段）
- `supabase/migrations/202605250004_harden_ai_quota_rpc.sql`（重新定义 `claim_ai_request`，`skill in ('W', 'S', 'H')`）
- `supabase/migrations/202605260001_rewards_and_streak_repairs.sql`（重新定义 `get_learning_stats`，增加 `claimed_reward_days`、`repaired_dates`）

迁移采用 `create or replace`，但如果 Supabase 迁移工具因某种原因重新执行中间版本（如 003），它会覆盖后续版本（004/011）的改进。003 的 `claim_ai_request` 不允许 `skill = 'H'`，会导致 `ai-health` 函数直接报错。

**建议**: 后续迁移文件使用 `drop function if exists ... cascade` 后再 `create or replace`；或在 CI 中加入迁移顺序校验。

---

### B4. 口语 Part 1 提示语模板对某些主题不自然

**文件**: `apps/web-vue/src/content/speaking.ts:33-40`

所有 80 道 Part 1 题目使用同一个模板：
```
`Do you often think about ${topic}?`
`Has your opinion about this changed since childhood?`
`Would you like this to be different in the future?`
```

但对 "Home"、"Food"、"Weather" 等主题，`"Do you often think about home?"` 语义别扭（IELTS 真实 Part 1 通常是 "Do you like your home?" / "What's your home like?"）。

**建议**: 为每个 Part 1 主题编写更贴近真实考试的独立提示语。

---

### B5. 口语录音空 Blob 无前端校验

**文件**: `apps/web-vue/src/pages/speaking.vue:127-138`

用户可能在开始录音后立即停止（录音时长接近 0），此时 `stopMediaRecorder()` 返回的 Blob 可能为空。`scoreSpeakingWithAI()` 会将空音频发给 Edge Function，浪费 AI 配额并可能返回垃圾数据。

**建议**: 在 `scoreRecording()` 中检查 `blob.size > 0` 且 `durationSec >= 1`，否则直接提示"录音太短"。

---

## ⚠️ 二、风险与设计隐患

### R1. 两个版本的 `claim_ai_request` 行为不同（003 vs 004）

003 版本在 `v_existing_status in ('started', 'success')` 时静默返回；004 版本改为在 `v_existing_status is not null`（包括 error/rate_limited）时抛出 `AI_DUPLICATE_REQUEST_ID` 异常。这意味着如果用户第一次评分失败（error 状态），再次用相同 `requestId` 重试，004 会拒绝请求。Edge Function 端已处理了这块（409 返回），不影响用户，但行为差异值得注意。

---

### R2. localStorage 写入失败时静默吞掉（数据丢失可感知性差）

多处代码（`dashboard.ts`, `gamification.ts`, `flashcard.ts`）在 `localStorage.setItem` 失败时只 `catch` 不重新抛出：

```typescript
try {
  localStorage.setItem(key, JSON.stringify(value))
} catch {
  // Keep the in-memory study state usable
}
```

这是**设计意图**（in-memory 可用即可），但用户如果长期不关闭浏览器标签页、storage 满了也不知情，一旦刷新页面就会丢失当天的进度。没有 UI 提示用户 storage 已满。

**建议**: 在 localStorage 写入失败时，通过 `syncError` 机制显示一个不可关闭的 banner："浏览器存储空间不足，请清理后刷新"。

---

### R3. 前端 `requireSupabase()` 可能被绕过

**文件**: `apps/web-vue/src/lib/supabase.ts:17-20`

`requireSupabase()` 抛出异常，但 `dataService.ts` 中的多个函数调用 `requireSupabase()` 时，如果调用方没做 try/catch，异常会冒泡到用户。已登录用户不太会遇到这个问题，但未配置 Supabase 的新开发者会直接看到未捕获的错误。

---

### R4. 写作评分超时 60 秒 vs Edge Function 内部 45 秒超时不一致

**文件**:
- `apps/web-vue/src/services/scoring.ts:27` — 前端 `timeout: 60000`
- `supabase/functions/score-writing/index.ts` — `providerTimeoutMs = 45000`

前端 60 秒超时，Edge Function 内部 `fetchWithTimeout` 是 45 秒。这意味着 DeepSeek/Gemini 在 45 秒时超时，但前端还会再等 15 秒才放弃，浪费用户等待时间。

**建议**: 前端 timeout 设为 50 秒（比后端多 5 秒 buffer）。

---

### R5. Edge Function 共享模块被前端测试直接引用（脆弱耦合）

**文件**: `apps/web-vue/src/services/ieltsExaminer.test.ts:1-7`

```typescript
import {
  calibrateSpeakingScore,
  calibrateWritingScore,
  ...
} from '../../../../supabase/functions/_shared/ieltsExaminer'
```

前端 vitest 直接导入了 Deno 环境的 Edge Function 代码。虽然两者都是 TypeScript 且当前兼容，但如果 `ieltsExaminer.ts` 引入了 Deno 特有 API（如 `Deno.env`），前端测试会直接炸掉。

**建议**: 将共享的评分校准逻辑提取到独立包中，两端通过 npm workspace 引用。

---

### R6. 离线优先架构中的冲突解决策略不明确

当用户在不同设备上登录同一账号时，`syncFromCloud` 用云端数据完全覆盖本地数据。如果用户在两台设备上都做了修改，其中一台的数据会丢失。

**建议**: 至少对比 `updated_at` 时间戳，保留较新的数据。

---

## 💡 三、改进建议

### I1. 缺少 CI/CD 流水线

整个项目没有 GitHub Actions 或其他 CI 配置。虽然有 vitest 和 playwright 测试，但没有自动运行。

**建议**: 添加 `.github/workflows/ci.yml`，至少包含：
- `npm run typecheck`
- `npm run test`
- `npm run build`
- 条件性 `npm run test:e2e`（需要 Supabase 测试环境）

---

### I2. 听力/阅读页面功能不完整

`listening.vue` 使用 Web Speech API（TTS）模拟播放，但：
- 没有真实的音频文件加载
- TTS 在不同浏览器/OS 上的发音质量差异大
- 没有 Section 1-4 的差异化难度（全部共享同一个代码逻辑）

`reading.vue` 的 passage 内容通过 `buildPassage()` 程序化生成（所有 96 篇都是同一个模板换主题词），内容质量有限。

**建议**: 为听力和阅读接入真实内容源（如剑桥雅思公开样题），或至少手动编写 10-20 篇高质量样题。

---

### I3. 诊断页面只有 UI，无实际功能

**文件**: `apps/web-vue/src/pages/diagnostic.vue`

诊断页面的"完成当前项目"按钮只是推进步骤序号，没有真实的测试内容、题目或评分逻辑。

**建议**: 将诊断流程接入实际的听/读/写/说测试内容，并产出分数画像。

---

### I4. 测试覆盖率不足

- 有单元测试覆盖了大部分 service 和 store 的核心路径
- 但**组件测试为零**（没有任何 `.vue` 文件的 vitest 测试）
- E2E 只有 2 个 smoke 测试（路由 + 登录流程）
- `writing.vue` 和 `speaking.vue`（最复杂的页面）完全没有测试

**建议**: 优先为 `writing.vue` 和 `speaking.vue` 添加组件测试（timer、AI 评分流程、错误处理）。

---

### I5. TypeScript `strict: true` 但有多处 `!` 非空断言

`tsconfig.json` 设置了 `strict: true`，但代码中大量使用 `!` 非空断言（如 `writingPrompts.find(item => item.type === 'task2')!`），如果内容池为空会直接抛运行时错误。

**建议**: 用防御性代码替代非空断言，例如 `find(...) ?? writingPrompts[0]` 并在找不到时抛出有意义的错误。

---

### I6. 英语 / 中文混杂，缺少 i18n 框架

所有 UI 文本硬编码在 `.vue` 文件中，中英文混杂（如 toast 提示是英文，页面标题是中文）。未来如果要支持多语言会很困难。

**建议**: 引入 `vue-i18n` 或将所有用户可见字符串提取到 locale 文件中。

---

### I7. 生产环境 EdgeOne 部署配置缺少 SPA fallback

**文件**: `edgeone.json`

EdgeOne Pages 配置中没有显式的 SPA fallback 规则。对比 `vercel.json` 有 `rewrites`，但 `edgeone.json` 只有 headers。如果 EdgeOne 没有默认 SPA 行为，直接访问 `/writing` 等路由会 404。

**建议**: 确认 EdgeOne 有默认 SPA fallback，或添加 `routes` 配置。

---

### I8. 性能：大量 `console.info` / `console.warn` 在生产构建中保留

AI 评分相关的 `console.info('[writing-ai] request:start', ...)` 和 `console.warn` 在生产构建中没有被移除。虽然 Vite 不会默认 tree-shake console，但这些日志在生产环境下没有价值且暴露内部细节。

**建议**: 用 `import.meta.env.DEV` 包裹调试日志，或配置 `vite build` 的 `terserOptions.drop_console`。

---

### I9. 暗色主题没有亮色模式支持

`theme.css` 是硬编码的暗色主题（`--background: #080a0f`）。没有 CSS 变量的亮色替代方案。

**建议**: 如果未来要支持亮色模式，现在就可以用 `prefers-color-scheme` 或 `data-theme` 属性将变量分层。

---

### I10. 写作 store 中 Timer Interval 内存泄漏风险

**文件**: `apps/web-vue/src/pages/writing.vue:87-99`

当 `tick()` 将 `timeRemaining` 减到 0 后设置 `timerRunning = false`，但页面的 `timerInterval` 仍继续每秒触发 `store.tick()`。虽然 `tick()` 第一行有 `if (!timerRunning.value) return` 守卫，但 `setInterval` 本身没有停止，存在微小但持续的性能浪费。

**建议**: 在 `tick()` 返回 false 时由页面清除 interval，或 store 内部自己管理 interval。

---

### I11. `speakingCueSets` 的 240 道题目在 `library.vue` 和 `speaking.vue` 之间不一致

`library.vue` 只展示 `speakingCueSets.slice(0, 24)`，`speaking.vue` 可以访问全部 240 道。用户在题库中看到的题目和在练习页实际刷到的题目不完全对应。

---

### I12. `vocabularyChunks` 被生成为 800 条但 flashcard 的 `skillTags` 使用的是 `SkillKey` 类型 (`'L'|'R'|'W'|'S'`)，词汇条目没有 `skillTags` 字段

**文件**: `apps/web-vue/src/content/vocabulary.ts:23-30`

`VocabularyChunk` 接口没有 `skillTags` 字段，但 `Flashcard` 接口有。当词汇条目被转换为闪卡时，`skillTags` 会是空数组，导致闪卡无法按技能筛选。

**建议**: 给 `VocabularyChunk` 增加 `skillTags` 字段，或在转换时根据 theme 自动推导。

---

## 📊 总结

| 类别 | 数量 |
| --- | --- |
| 确认 Bug | 5 |
| 风险 / 设计隐患 | 6 |
| 改进建议 | 12 |

**总体评价**: 代码整体质量较高 —— TypeScript strict 模式、Pinia 模块化 store、RLS 完整、AI 评分有多层校准和限流保护、测试覆盖了核心逻辑路径。主要问题集中在：迁移文件的版本管理风险、内容质量（程序化生成）、听/读/诊断功能不完整、以及缺少 CI/CD。无安全漏洞。
