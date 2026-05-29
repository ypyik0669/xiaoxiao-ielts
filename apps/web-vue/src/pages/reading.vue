<template>
  <div class="page-shell reading-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">阅读训练</p>
        <h1 class="page-title">{{ store.passage.title }}</h1>
        <p class="page-subtitle">
          先抓结构，再做定位。目标是减少逐词硬读，把时间留给判断题和段落匹配。
        </p>
      </div>
      <div class="skill-status">
        <span>{{ store.sessionLabel }}</span>
        <strong>{{ phaseLabel }}</strong>
      </div>
      <button v-if="store.sessionMode !== 'mock'" class="btn btn-secondary" type="button" @click="openModeDialog">选择模式</button>
    </header>

    <section v-if="showModeDialog" class="mode-backdrop" role="dialog" aria-modal="true" aria-label="选择阅读练习模式">
      <div class="card mode-dialog">
        <div class="mode-header">
          <div>
            <span class="status-pill primary">Reading setup</span>
            <h2>选择阅读模式</h2>
          </div>
          <button class="btn btn-secondary" type="button" @click="showModeDialog = false">关闭</button>
        </div>

        <div class="mode-tabs">
          <button type="button" :class="{ active: modeDraft === 'practice' }" @click="selectMode('practice')">实践模式</button>
          <button type="button" :class="{ active: modeDraft === 'mock' }" @click="selectMode('mock')">模拟考试模式</button>
        </div>

        <div class="part-grid">
          <label v-for="part in readingParts" :key="part" :class="{ locked: modeDraft === 'mock' }">
            <input
              type="checkbox"
              :checked="modeDraft === 'mock' || partDraft.includes(part)"
              :disabled="modeDraft === 'mock'"
              @change="togglePart(part)"
            />
            <span>Passage {{ part }}</span>
            <small>{{ part === 1 ? '定位和填空' : part === 2 ? '判断和匹配' : '综合题组' }}</small>
          </label>
        </div>

        <label class="time-field">
          <span>{{ modeDraft === 'mock' ? '固定考试时间' : '练习时间（分钟）' }}</span>
          <input v-model.number="minuteDraft" type="number" min="5" max="90" :disabled="modeDraft === 'mock'" />
        </label>

        <div class="mode-actions">
          <button class="btn" type="button" :disabled="modeDraft === 'practice' && partDraft.length === 0" @click="startConfiguredSession">
            开始这一组
          </button>
        </div>
      </div>
    </section>

    <section class="practice-layout">
      <main class="practice-main" :class="{ 'reading-cbt-main': store.phase !== 'skim' }">
        <div v-if="store.phase === 'skim'" class="hero-panel skim-card">
          <div>
            <span class="status-pill primary">{{ store.sessionMode === 'mock' ? '60 分钟阅读' : '90 秒略读' }}</span>
            <h2>{{ store.sessionMode === 'mock' ? '按真实阅读考试节奏完成 Passage 1-3。' : '先看标题和段首句。' }}</h2>
            <p>{{ store.sessionMode === 'mock' ? '进入后连续计时，不额外给略读倒计时。' : '把握文章结构和主题，再进入精读作答。' }}</p>
          </div>
          <div class="skim-timer">{{ store.sessionMode === 'mock' ? store.formattedReadingTime : store.formattedSkimTime }}</div>
          <button v-if="!store.timerRunning" class="btn" @click="handleStart">开始阅读</button>
        </div>

        <PassageViewer
          :title="store.passage.title"
          :content="store.passage.content"
          :wordCount="store.passage.wordCount"
          :isSkimMode="store.phase === 'skim' && store.sessionMode !== 'mock'"
          :formattedTime="store.formattedSkimTime"
        />

        <div v-if="store.phase === 'reading'" class="card timer-card">
          <span>阅读计时</span>
          <strong :class="{ urgent: store.readingTimeRemaining < 300 }">{{ store.formattedReadingTime }}</strong>
        </div>

        <div v-if="store.phase === 'reading' || store.phase === 'review'" class="card">
          <div class="section-heading">
            <h2>题目</h2>
            <span class="status-pill">{{ store.passage.questions.length }} 题</span>
          </div>
          <div v-for="q in store.passage.questions" :id="`reading-q-${q.id}`" :key="q.id" class="q-item">
            <div class="q-header">
              <span>Q{{ q.id }}</span>
              <span>{{ q.type }}</span>
              <span>段 {{ q.paragraphRef }}</span>
            </div>
            <p>{{ q.question }}</p>
            <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" placeholder="答案..." />
            <div v-if="store.phase === 'review' && store.sessionMode !== 'mock'" class="q-review">
              <span :class="isCorrect(q) ? 'q-correct' : 'q-wrong'">
                {{ isCorrect(q) ? '正确' : '需要复盘' }}：{{ getCorrectAnswer(q) }}
              </span>
              <SynonymChain v-if="!isCorrect(q)" :synonyms="getSynonyms(q)" />
            </div>
          </div>
          <button v-if="store.phase === 'review' && store.sessionMode !== 'mock'" class="btn btn-secondary" @click="store.nextPassage()">下一篇</button>
          <button v-if="canAdvanceMockPassage" class="btn btn-secondary" @click="advanceMockPassage">完成当前 Passage，进入下一篇</button>
        </div>

        <div v-if="store.phase === 'review'" class="card score-card">
          <div>
            <span>{{ store.sessionMode === 'mock' ? '当前 Passage 已提交' : '本次得分' }}</span>
            <strong v-if="store.sessionMode !== 'mock'">{{ store.correctCount }}/{{ store.totalCount }} ({{ store.score }}%)</strong>
            <strong v-else>{{ store.sessionIndex + 1 }}/{{ store.sessionPassages.length }}</strong>
          </div>
          <button v-if="store.sessionMode !== 'mock'" class="btn btn-secondary" @click="handleReset">重新练习</button>
          <button v-if="canCompleteMockModule" class="btn" @click="completeMockModule">完成阅读，返回模考</button>
        </div>
        <p v-if="scoringError" class="scoring-error">{{ scoringError }}</p>
      </main>

      <aside class="right-rail">
        <div class="card helper-card">
          <h2>练习目标</h2>
          <p>90 秒内识别主题句，随后用题干关键词快速定位，而不是反复从头找答案。</p>
        </div>
        <div class="card helper-card">
          <h2>当前节奏</h2>
          <div class="status-row"><span>模式</span><strong>{{ store.sessionMode === 'mock' ? '模拟考试' : '实践模式' }}</strong></div>
          <div class="status-row"><span>Passage</span><strong>{{ store.sessionIndex + 1 }}/{{ store.sessionPassages.length }}</strong></div>
          <div class="status-row"><span>阶段</span><strong>{{ phaseLabel }}</strong></div>
          <div class="status-row"><span>剩余时间</span><strong>{{ store.formattedReadingTime }}</strong></div>
        </div>
        <div class="card helper-card">
          <h2>题号导航</h2>
          <div class="part-nav">
            <span
              v-for="(_, index) in store.sessionPassages"
              :key="index"
              :class="{ active: index === store.sessionIndex, done: index < store.sessionIndex }"
            >
              P{{ index + 1 }}
            </span>
          </div>
          <p>{{ store.passage.questions.length }} questions · {{ store.sessionQuestionTotal }} total in session</p>
        </div>
        <ExamAnswerSheet
          v-if="store.phase === 'reading' || store.phase === 'review'"
          title="阅读答题卡"
          :questions="answerSheetQuestions"
          :readonly="store.phase === 'review'"
          submitLabel="提交阅读答案"
          @jump="scrollToQuestion"
          @submit="handleSubmitAnswers"
        />
        <div class="card helper-card">
          <h2>下一步建议</h2>
          <p>如果错题集中在同义替换，结束后把替换词组加入闪卡。</p>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useReadingStore, type ReadingPart, type ReadingSessionMode } from '@/stores/reading'
import { useMockExamStore } from '@/stores/mockExam'
import PassageViewer from '@/components/reading/PassageViewer.vue'
import SynonymChain from '@/components/reading/SynonymChain.vue'
import ExamAnswerSheet from '@/components/exam/ExamAnswerSheet.vue'
import type { ReadingQuestion } from '@/stores/reading'
import { evaluateReadingAnswers, type ReadingReviewQuestion } from '@/services/objectiveAnswerKeys'

const store = useReadingStore()
const mockExam = useMockExamStore()
const router = useRouter()
const readingParts: ReadingPart[] = [1, 2, 3]
const showModeDialog = ref(false)
const modeDraft = ref<ReadingSessionMode>(store.sessionMode)
const partDraft = ref<ReadingPart[]>([...store.selectedParts])
const minuteDraft = ref(store.readingMinutes)
const readingReviewById = ref<Record<number, ReadingReviewQuestion>>({})
const scoringError = ref('')

let skimInterval: ReturnType<typeof setInterval> | null = null
let readInterval: ReturnType<typeof setInterval> | null = null

const phaseLabel = computed(() => store.phase === 'skim' ? '略读阶段' : store.phase === 'reading' ? '作答阶段' : '复盘阶段')
const answerSheetQuestions = computed(() =>
  store.sessionMode === 'mock'
    ? store.sessionPassages.flatMap((passage, passageIndex) => {
        const offset = store.sessionPassages
          .slice(0, passageIndex)
          .reduce((sum, item) => sum + item.questions.length, 0)
        return passage.questions.map((question, questionIndex) => ({
          id: `${passageIndex}:${question.id}`,
          label: String(offset + questionIndex + 1),
          answered: Boolean(readSessionAnswer(passageIndex, question.id).trim()),
        }))
      })
    : store.passage.questions.map(question => ({
        id: question.id,
        label: `Q${question.id}`,
        answered: Boolean(question.userAnswer.trim()),
      }))
)
const canCompleteMockModule = computed(() =>
  store.phase === 'review' &&
  isRunningReadingMock.value &&
  store.sessionIndex === store.sessionPassages.length - 1
)
const canAdvanceMockPassage = computed(() =>
  store.phase === 'review' &&
  isRunningReadingMock.value &&
  store.sessionIndex < store.sessionPassages.length - 1
)
const isRunningReadingMock = computed(() =>
  store.sessionMode === 'mock' &&
  mockExam.status === 'running' &&
  mockExam.currentModule?.key === 'R'
)

function openModeDialog() {
  modeDraft.value = store.sessionMode
  partDraft.value = [...store.selectedParts]
  minuteDraft.value = store.sessionMode === 'mock' ? 60 : store.readingMinutes
  showModeDialog.value = true
}

function selectMode(mode: ReadingSessionMode) {
  modeDraft.value = mode
  if (mode === 'mock') {
    minuteDraft.value = 60
    partDraft.value = [...readingParts]
  } else if (partDraft.value.length === 0) {
    partDraft.value = [1]
    minuteDraft.value = 20
  }
}

function togglePart(part: ReadingPart) {
  if (modeDraft.value === 'mock') return
  partDraft.value = partDraft.value.includes(part)
    ? partDraft.value.filter(item => item !== part)
    : [...partDraft.value, part].sort((a, b) => a - b)
}

function startConfiguredSession() {
  clearTimers()
  store.configureSession(modeDraft.value, modeDraft.value === 'mock' ? readingParts : partDraft.value, minuteDraft.value)
  showModeDialog.value = false
}

function clearSkimInterval() {
  if (!skimInterval) return
  clearInterval(skimInterval)
  skimInterval = null
}

function clearReadInterval() {
  if (!readInterval) return
  clearInterval(readInterval)
  readInterval = null
}

function clearTimers() {
  clearSkimInterval()
  clearReadInterval()
}

function startReadingInterval() {
  if (readInterval) return
  readInterval = setInterval(() => {
    store.tickReading()
    if (store.phase !== 'reading' || !store.timerRunning) clearReadInterval()
  }, 1000)
}

function handleStart() {
  if (store.sessionMode === 'mock') {
    handleStartReading()
  } else {
    handleStartSkim()
  }
}

function handleStartSkim() {
  clearTimers()
  store.startSkim()
  skimInterval = setInterval(() => {
    store.tickSkim()
    if (store.phase === 'reading') {
      clearSkimInterval()
      startReadingInterval()
    }
  }, 1000)
}

function handleStartReading() {
  clearTimers()
  store.startReading()
  startReadingInterval()
}

async function handleSubmitAnswers() {
  clearTimers()
  if (store.sessionMode === 'mock') {
    readingReviewById.value = {}
    store.submitAnswers()
    return
  }
  try {
    scoringError.value = ''
    const result = await evaluateReadingAnswers(store.passage.id, store.passage.questions, { includeReview: true })
    readingReviewById.value = Object.fromEntries(result.reviewQuestions.map(question => [question.id, question]))
    store.submitAnswers(result.correct)
  } catch (error) {
    scoringError.value = error instanceof Error ? error.message : '阅读答案评分暂时不可用。'
  }
}

function scrollToQuestion(id: number | string) {
  const [passageIndex, questionId] = String(id).includes(':')
    ? String(id).split(':')
    : [String(store.sessionIndex), String(id)]
  if (Number(passageIndex) !== store.sessionIndex) return
  document.getElementById(`reading-q-${questionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

async function completeMockModule() {
  if (!store.completeCurrentMockPassage()) return
  if (!store.allMockPassagesComplete) return
  if (mockExam.completeCurrentModule('R')) {
    await router.push('/mock-tests')
  }
}

function advanceMockPassage() {
  if (store.advanceMockPassage()) startReadingInterval()
}

function readSessionAnswer(passageIndex: number, questionId: number) {
  if (passageIndex === store.sessionIndex) {
    return store.passage.questions.find(question => question.id === questionId)?.userAnswer ?? ''
  }
  return store.completedPassages[passageIndex]?.answers[questionId] ?? ''
}

function handleReset() {
  clearTimers()
  scoringError.value = ''
  readingReviewById.value = {}
  store.resetSession()
}

function isCorrect(q: ReadingQuestion): boolean {
  return Boolean(readingReviewById.value[q.id]?.isCorrect)
}

function getCorrectAnswer(q: ReadingQuestion) {
  return readingReviewById.value[q.id]?.correctAnswer ?? '服务器已完成判分，正式环境不下发答案文本'
}

function getSynonyms(q: ReadingQuestion) {
  return readingReviewById.value[q.id]?.synonyms ?? []
}

onMounted(() => {
  mockExam.restoreMock()
  if (isRunningReadingMock.value && store.timerRunning && store.phase === 'reading') startReadingInterval()
})

onUnmounted(() => clearTimers())

watch(
  () => ({
    phase: store.phase,
    timerRunning: store.timerRunning,
    skimTimeRemaining: store.skimTimeRemaining,
    readingTimeRemaining: store.readingTimeRemaining,
    answers: store.passage.questions.map(question => question.userAnswer),
    completedPassages: store.completedPassages,
    sessionIndex: store.sessionIndex,
  }),
  () => {
    if (isRunningReadingMock.value) mockExam.persistCurrentState()
  },
  { deep: true },
)
</script>

<style scoped>
.skill-status {
  min-width: 140px;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: right;
}

.skill-status span {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.skill-status strong {
  font-size: 1rem;
}

.mode-backdrop {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(2, 4, 10, 0.72);
  backdrop-filter: blur(10px);
}

.mode-dialog {
  width: min(640px, 100%);
  display: grid;
  gap: 1rem;
}

.mode-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.mode-header h2 {
  margin-top: 0.6rem;
  font-size: 1.2rem;
}

.mode-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.mode-tabs button,
.part-grid label {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-elevated);
  color: var(--text-primary);
}

.mode-tabs button {
  padding: 0.75rem;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.mode-tabs button.active {
  border-color: rgba(124, 140, 255, 0.48);
  background: rgba(124, 140, 255, 0.12);
}

.part-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
}

.part-grid label {
  display: grid;
  gap: 0.35rem;
  min-height: 104px;
  padding: 0.75rem;
}

.part-grid label.locked {
  opacity: 0.72;
}

.part-grid input {
  width: 1rem;
  height: 1rem;
}

.part-grid span {
  font-weight: 750;
}

.part-grid small,
.time-field span,
.helper-card .part-nav + p {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.time-field {
  display: grid;
  gap: 0.4rem;
}

.time-field input {
  width: 160px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-elevated);
  color: var(--text-primary);
  padding: 0.65rem 0.75rem;
}

.time-field input:disabled {
  opacity: 0.6;
}

.mode-actions {
  display: flex;
  justify-content: flex-end;
}

.practice-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.reading-cbt-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(360px, 1fr);
  grid-auto-flow: dense;
  align-items: start;
}

.reading-cbt-main :deep(.passage-card) {
  grid-column: 1;
  position: sticky;
  top: 1rem;
  max-height: calc(100vh - 7rem);
  overflow: auto;
}

.reading-cbt-main .timer-card {
  grid-column: 1 / -1;
  order: -1;
}

.reading-cbt-main > .card:not(.timer-card):not(.score-card):not(.passage-card) {
  grid-column: 2;
  max-height: calc(100vh - 7rem);
  overflow: auto;
}

.reading-cbt-main .score-card {
  grid-column: 2;
}

.skim-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 1rem;
  padding: 1.4rem;
}

.skim-card > * {
  position: relative;
  z-index: 1;
}

.skim-card h2 {
  margin-top: 0.75rem;
  font-size: 1.35rem;
}

.skim-card p {
  color: var(--text-secondary);
}

.skim-timer {
  color: var(--warning);
  font-family: var(--font-mono);
  font-size: 2.4rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.timer-card,
.score-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.timer-card span,
.score-card span {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.timer-card strong,
.score-card strong {
  font-family: var(--font-mono);
  font-size: 1.25rem;
}

.timer-card strong { color: var(--success); }
.timer-card strong.urgent { color: var(--danger); }

.section-heading {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.section-heading h2,
.helper-card h2 {
  font-size: 1rem;
}

.q-item {
  padding: 0.9rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.q-item:last-of-type { border-bottom: none; }

.q-header {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.q-header span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.q-header span:first-child {
  color: var(--text-primary);
  font-weight: 700;
}

.q-item p {
  margin-bottom: 0.55rem;
  color: var(--text-primary);
  font-size: 0.9rem;
}

.q-input {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-elevated);
  color: var(--text-primary);
}

.q-input:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}

.q-review {
  margin-top: 0.55rem;
}

.q-correct,
.q-wrong {
  font-size: 0.8125rem;
  font-weight: 650;
}

.q-correct { color: var(--success); }
.q-wrong { color: var(--warning); }

.scoring-error {
  color: var(--danger);
  font-size: 0.875rem;
}

.helper-card p,
.helper-card li {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.status-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.875rem;
}

.status-row:last-child { border-bottom: none; }
.status-row span { color: var(--text-muted); }

.part-nav {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.4rem;
  margin: 0.75rem 0;
}

.part-nav span {
  display: grid;
  place-items: center;
  min-height: 34px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
}

.part-nav span.active {
  border-color: rgba(124, 140, 255, 0.48);
  background: rgba(124, 140, 255, 0.12);
  color: var(--text-primary);
}

.part-nav span.done {
  color: var(--success);
}

@media (max-width: 840px) {
  .reading-cbt-main {
    display: flex;
  }

  .reading-cbt-main :deep(.passage-card),
  .reading-cbt-main > .card:not(.timer-card):not(.score-card):not(.passage-card) {
    position: static;
    max-height: none;
    overflow: visible;
  }

  .skim-card {
    grid-template-columns: 1fr;
  }
  .skill-status { text-align: left; }
  .part-grid,
  .mode-tabs {
    grid-template-columns: 1fr;
  }
}
</style>
