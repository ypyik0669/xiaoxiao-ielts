<template>
  <div class="mock-page page-shell">
    <header class="page-header">
      <div>
        <p class="page-kicker">全真模考</p>
        <h1 class="page-title">全真模考</h1>
        <p class="page-subtitle">按 IELTS Academic 流程完成听力、阅读、写作和口语。严格计时，结果用于定位下一轮弱项。</p>
      </div>
      <button class="btn" @click="handlePrimaryAction">{{ primaryActionLabel }}</button>
    </header>

    <section class="mock-hero hero-panel">
      <div class="mock-copy">
        <span class="status-pill primary">预计 {{ mock.totalDurationMin }} 分钟</span>
        <h2>一次完整模考，确认她离目标分数还差哪里。</h2>
        <p>按 Listening → Reading → Writing → Speaking 顺序推进。前三科连续完成，口语作为独立模拟模块继续接上。</p>
      </div>
      <div class="rules-panel">
        <div><span>规则</span><strong>严格计时</strong></div>
        <div><span>当前</span><strong>{{ currentModuleLabel }}</strong></div>
        <div><span>进度</span><strong>{{ mock.progressPercent }}%</strong></div>
      </div>
    </section>

    <section class="mock-info-grid">
      <article v-for="module in mock.modules" :key="module.name" class="card mock-info-card" :class="module.status">
        <div class="mic-header">
          <span class="module-index">{{ module.index }}</span>
          <div>
            <span class="mic-title">{{ module.name }}</span>
            <p>{{ module.desc }}</p>
          </div>
          <span class="mic-time">{{ module.time }}</span>
        </div>
      </article>
    </section>

    <section class="mock-content-grid">
      <div class="card">
        <h3 class="section-title">历史模考成绩</h3>
        <div v-if="results.length" class="results-table">
          <div class="rt-header">
            <span>日期</span><span>听力</span><span>阅读</span><span>写作</span><span>口语</span><span>总分</span>
          </div>
          <div v-for="r in results" :key="r.id" class="rt-row">
            <span>{{ r.date }}</span>
            <span>{{ r.scores.L.toFixed(1) }}</span>
            <span>{{ r.scores.R.toFixed(1) }}</span>
            <span>{{ r.scores.W.toFixed(1) }}</span>
            <span>{{ r.scores.S.toFixed(1) }}</span>
            <span class="rt-overall">{{ r.scores.overall.toFixed(1) }}</span>
          </div>
        </div>
        <p v-else class="empty-state">还没有已保存的模考成绩。完成一次模考后，手动录入真实分数再保存。</p>
      </div>

      <aside class="right-rail">
        <div v-if="mock.status === 'idle' || mock.status === 'submitted'" class="card start-card">
          <h3 class="section-title">开始前确认</h3>
          <p>请确保有连续 3 小时，不切换到练习页外的内容。</p>
          <button class="btn" @click="handleStartMock">开始模考</button>
        </div>
        <div v-else class="card mock-running">
          <h3 class="section-title">{{ mock.status === 'score-entry' ? '录入成绩' : '模考进行中' }}</h3>
          <div class="mock-sections">
            <div v-for="module in mock.modules" :key="module.name" class="mock-section-item" :class="module.status">
              <span class="ms-status">{{ statusLabel(module.status) }}</span>
              <span class="ms-name">{{ module.name }}</span>
              <span class="ms-time">{{ module.time }}</span>
            </div>
          </div>
          <div v-if="mock.status === 'running'" class="runner-actions">
            <button class="btn" type="button" @click="enterCurrentModule">进入当前分项</button>
          </div>
          <form v-else class="score-form" @submit.prevent="saveCompletedMock">
            <div class="score-grid">
              <label v-for="skill in scoreSkills" :key="skill.key">
                <span>{{ skill.label }}</span>
                <input v-model="scoreDraft[skill.key]" type="number" min="0" max="9" step="0.5" required />
              </label>
            </div>
            <label class="weakness-input">
              <span>主要弱项</span>
              <textarea v-model="weaknessDraft" rows="3" placeholder="每行一条，例如：写作 Task 2 论证展开"></textarea>
            </label>
            <button class="btn" :disabled="!canSaveResult || isSavingResult" type="submit">
              {{ isSavingResult ? '保存中...' : '保存真实成绩' }}
            </button>
            <p v-if="saveError" class="error-text">{{ saveError }}</p>
          </form>
        </div>

        <div v-if="showReport" class="card report-card">
          <h3 class="section-title">模考报告</h3>
          <div class="report-overall">
            <span class="ro-score">{{ latestResult?.scores.overall.toFixed(1) }}</span>
            <span class="ro-label">预测总分</span>
          </div>
          <div class="report-weaknesses" v-if="latestResult">
            <span>主要弱项</span>
            <p>{{ weaknesses }}</p>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/supabase-auth'
import { useGamificationStore } from '@/stores/gamification'
import { useMockExamStore, type MockModuleStatus } from '@/stores/mockExam'
import {
  fetchMockResults,
  saveMockResult,
  type MockTestResult,
} from '@/services/dataService'
import { todayIso } from '@/services/privateStudyPlan'
import type { SkillKey } from '@/types'
import { XP_RULES } from '@/types'

const showReport = ref(false)
const router = useRouter()
const auth = useAuthStore()
const gamification = useGamificationStore()
const mock = useMockExamStore()
const results = ref<MockTestResult[]>([])
const isSavingResult = ref(false)
const saveError = ref('')
const scoreSkills: { key: SkillKey; label: string }[] = [
  { key: 'L', label: '听力' },
  { key: 'R', label: '阅读' },
  { key: 'W', label: '写作' },
  { key: 'S', label: '口语' },
]
const scoreDraft = reactive<Record<SkillKey, string>>({ L: '', R: '', W: '', S: '' })
const weaknessDraft = ref('')
const latestResult = computed(() => results.value[0] || null)
const weaknesses = computed(() => latestResult.value ? latestResult.value.weaknesses.join(' · ') : '')
const canSaveResult = computed(() =>
  scoreSkills.every(({ key }) => isValidBand(scoreDraft[key]))
)
const currentModuleLabel = computed(() =>
  mock.status === 'idle' ? '未开始' : mock.status === 'score-entry' ? '成绩录入' : mock.currentModule?.name ?? '已完成'
)
const primaryActionLabel = computed(() => {
  if (mock.status === 'running') return `进入${mock.currentModule?.name ?? '当前分项'}`
  if (mock.status === 'score-entry') return '录入成绩'
  return '开始全真模考'
})

watch(
  () => auth.user?.id ?? null,
  async userId => {
    if (!userId) {
      results.value = []
      return
    }
    try {
      results.value = await fetchMockResults(userId)
    } catch (error) {
      saveError.value = error instanceof Error ? error.message : '读取模考成绩失败。'
    }
  },
  { immediate: true },
)

onMounted(() => {
  mock.restoreMock()
})

function handlePrimaryAction() {
  if (mock.status === 'running') {
    void enterCurrentModule()
    return
  }
  if (mock.status === 'score-entry') return
  handleStartMock()
}

async function handleStartMock() {
  showReport.value = false
  saveError.value = ''
  mock.startMock()
  await enterCurrentModule()
}

async function enterCurrentModule() {
  const route = mock.continueCurrentModule()
  if (route) await router.push(route)
}

async function saveCompletedMock() {
  if (isSavingResult.value) return
  if (!mock.allModulesComplete) return
  if (!canSaveResult.value) return

  isSavingResult.value = true
  saveError.value = ''
  const scores = {
    L: Number(scoreDraft.L),
    R: Number(scoreDraft.R),
    W: Number(scoreDraft.W),
    S: Number(scoreDraft.S),
    overall: 0,
  }
  scores.overall = Math.round(((scores.L + scores.R + scores.W + scores.S) / 4) * 2) / 2
  const parsedWeaknesses = parseWeaknesses(weaknessDraft.value)
  const result = {
    date: todayIso(),
    scores,
    weaknesses: parsedWeaknesses,
  }

  try {
    if (auth.user) {
      const id = await saveMockResult(result, auth.user.id, {
        durationMin: 164,
        xpEarned: XP_RULES.weekly_mock_test,
        requestId: mock.requestId ?? `mock-${crypto.randomUUID()}`,
      })
      results.value.unshift({ ...result, id })
      await gamification.syncFromCloud(auth.user.id)
    } else {
      results.value.unshift({ ...result, id: String(Date.now()) })
      gamification.logActivity('weekly_mock_test')
    }
    mock.submitDraftResult(scores, parsedWeaknesses)
    resetScoreDraft()
    showReport.value = true
  } catch (error) {
    saveError.value = error instanceof Error ? error.message : '保存模考成绩失败。'
  } finally {
    isSavingResult.value = false
  }
}

function parseWeaknesses(value: string): string[] {
  return value
    .split(/[\n,，、]+/)
    .map(item => item.trim())
    .filter(Boolean)
}

function resetScoreDraft() {
  scoreDraft.L = ''
  scoreDraft.R = ''
  scoreDraft.W = ''
  scoreDraft.S = ''
  weaknessDraft.value = ''
}

function isValidBand(value: string) {
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 && number <= 9 && number * 2 === Math.round(number * 2)
}

function statusLabel(status: MockModuleStatus) {
  if (status === 'completed') return 'Done'
  if (status === 'active') return 'Now'
  return 'Next'
}
</script>

<style scoped>
.mock-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.55fr);
  gap: 1rem;
  padding: 1.5rem;
}

.mock-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.85rem;
}

.mock-copy h2 {
  max-width: 820px;
  font-size: clamp(1.6rem, 2.1vw, 2.1rem);
  line-height: 1.18;
}

.mock-copy p {
  color: var(--text-secondary);
}

.rules-panel {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.65rem;
  align-self: center;
}

.rules-panel div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255,255,255,0.03);
}

.rules-panel span { color: var(--text-muted); font-size: 0.8125rem; }
.rules-panel strong { font-size: 0.875rem; }
.mock-info-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.mock-info-card {
  min-height: 132px;
}

.mock-info-card.active {
  border-color: rgba(124, 140, 255, 0.42);
  background: rgba(124, 140, 255, 0.08);
}

.mock-info-card.completed {
  border-color: rgba(82, 196, 143, 0.36);
}

.mic-header { display: flex; flex-direction: column; gap: 0.65rem; }
.module-index { color: var(--text-muted); font-family: var(--font-mono); font-size: 0.8125rem; }
.mic-title { display: block; color: var(--text-primary); font-size: 1rem; font-weight: 700; }
.mic-header p { color: var(--text-secondary); font-size: 0.8125rem; }
.mic-time { color: var(--primary-hover); font-size: 0.8125rem; font-weight: 650; }
.mock-content-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr); gap: 1rem; align-items: start; }
.results-table { margin-top: 1rem; font-size: 0.875rem; }
.rt-header, .rt-row { display: grid; grid-template-columns: 1.6fr repeat(5, 1fr); gap: 0.5rem; padding: 0.65rem 0; border-bottom: 1px solid var(--border-subtle); }
.rt-header { color: var(--text-muted); font-size: 0.75rem; font-weight: 700; }
.rt-overall { color: var(--primary-hover); font-family: var(--font-mono); font-weight: 700; }
.start-card, .mock-running, .report-card { display: flex; flex-direction: column; gap: 0.85rem; }
.start-card p { color: var(--text-secondary); font-size: 0.875rem; }
.empty-state { margin-top: 1rem; color: var(--text-secondary); font-size: 0.875rem; }
.mock-sections { display: flex; flex-direction: column; gap: 0.5rem; }
.mock-section-item { display: grid; grid-template-columns: 48px 1fr auto; gap: 0.75rem; align-items: center; padding: 0.65rem; border: 1px solid var(--border-subtle); border-radius: var(--radius); color: var(--text-muted); }
.mock-section-item.active { border-color: rgba(124, 140, 255, 0.35); color: var(--text-primary); background: rgba(124, 140, 255, 0.08); }
.mock-section-item.completed { color: var(--success); }
.ms-status, .ms-time { font-size: 0.75rem; }
.ms-name { font-weight: 650; }
.runner-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}
.mock-running .btn:disabled { opacity: 0.45; cursor: not-allowed; }
.score-form { display: grid; gap: 0.75rem; }
.score-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.5rem; }
.score-grid label,
.weakness-input { display: grid; gap: 0.35rem; color: var(--text-muted); font-size: 0.75rem; }
.score-grid input,
.weakness-input textarea {
  width: 100%;
  padding: 0.6rem 0.65rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
  color: var(--text-primary);
}
.score-grid input:focus,
.weakness-input textarea:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}
.error-text { color: var(--danger); font-size: 0.8125rem; }
.report-overall { display: flex; align-items: baseline; gap: 0.5rem; }
.ro-score { color: var(--text-primary); font-family: var(--font-display); font-size: 3rem; line-height: 1; }
.ro-label { color: var(--text-muted); font-size: 0.8125rem; }
.report-weaknesses { padding: 0.75rem; border: 1px solid rgba(216, 154, 69, 0.24); border-radius: var(--radius); background: rgba(216, 154, 69, 0.08); }
.report-weaknesses span { color: var(--warning); font-size: 0.8125rem; font-weight: 700; }
.report-weaknesses p { margin-top: 0.25rem; color: var(--text-secondary); font-size: 0.875rem; }
@media (max-width: 1180px) { .mock-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mock-content-grid, .mock-hero { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .mock-info-grid, .score-grid, .runner-actions { grid-template-columns: 1fr; } .rt-header, .rt-row { grid-template-columns: 1.5fr repeat(5, 0.7fr); font-size: 0.75rem; } }
</style>
