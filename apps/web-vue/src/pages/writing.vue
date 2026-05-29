<template>
  <div class="page-shell writing-page-shell">
    <header class="page-header">
      <div>
        <p class="page-kicker">写作私教</p>
        <h1 class="page-title">写完一稿后，立刻拿到四维评分和二稿方向。</h1>
        <p class="page-subtitle">
          左侧保持真实考试写作流，右侧只突出最重要的评分证据和下一步修改。
        </p>
      </div>
      <div class="header-tools">
        <div class="skill-status">
          <span>{{ store.sessionLabel }}</span>
          <strong>{{ store.currentPrompt.type === 'task1' ? 'Task 1' : 'Task 2' }}</strong>
        </div>
        <button v-if="store.sessionMode !== 'mock'" class="btn btn-secondary" type="button" @click="openModeDialog">选择模式</button>
      </div>
    </header>

    <section v-if="showModeDialog" class="mode-backdrop" role="dialog" aria-modal="true" aria-label="选择写作练习模式">
      <div class="card mode-dialog">
        <div class="mode-header">
          <div>
            <span class="status-pill primary">Writing setup</span>
            <h2>选择写作模式</h2>
          </div>
          <button class="btn btn-secondary" type="button" @click="showModeDialog = false">关闭</button>
        </div>

        <div class="mode-tabs">
          <button type="button" :class="{ active: modeDraft === 'practice' }" @click="selectMode('practice')">实践模式</button>
          <button type="button" :class="{ active: modeDraft === 'mock' }" @click="selectMode('mock')">模拟考试模式</button>
        </div>

        <div class="part-grid">
          <label v-for="task in writingTasks" :key="task.key" :class="{ locked: modeDraft === 'mock' }">
            <input
              type="checkbox"
              :checked="modeDraft === 'mock' || taskDraft.includes(task.key)"
              :disabled="modeDraft === 'mock'"
              @change="toggleTask(task.key)"
            />
            <span>{{ task.label }}</span>
            <small>{{ task.help }}</small>
          </label>
        </div>

        <div class="mode-actions">
          <button class="btn" type="button" :disabled="modeDraft === 'practice' && taskDraft.length === 0" @click="startConfiguredSession">
            开始写作
          </button>
        </div>
      </div>
    </section>

    <section class="writing-page">
      <main class="writing-main" :class="{ 'writing-cbt-main': store.sessionMode === 'mock' }">
        <WritingPromptCard :prompt="store.currentPrompt" :showChecklist="true" />

        <div class="writing-toolbar card">
          <TimerPanel
            :formatted="store.formattedTime"
            :color="store.timerColor"
            :isCritical="store.isTimerCritical"
            :running="store.timerRunning"
            :time="store.timeRemaining"
            :total="store.timerTotalSeconds"
            :controlsLocked="store.sessionMode === 'mock'"
            @start="handleStart"
            @pause="handlePause"
            @reset="handleReset"
          />
          <div class="word-count-display">
            <span class="word-count-num" :class="{ 'count-low': store.wordCount < store.minWords }">
              {{ store.wordCount }}
            </span>
            <span>/ {{ store.minWords }} 词</span>
          </div>
        </div>

        <div class="segmented-tabs draft-tabs">
          <button
            class="segmented-tab"
            :class="{ active: store.currentDraft === 'draft1' }"
            @click="store.currentDraft = 'draft1'"
          >
            一稿 <span v-if="store.wordCount1 > 0">{{ store.wordCount1 }} 词</span>
          </button>
          <button
            class="segmented-tab"
            :class="{ active: store.currentDraft === 'draft2' }"
            :disabled="!store.hasScored"
            @click="store.currentDraft = 'draft2'"
          >
            二稿 <span v-if="store.wordCount2 > 0">{{ store.wordCount2 }} 词</span>
          </button>
        </div>

        <div class="writing-area">
          <textarea
            v-if="store.currentDraft === 'draft1'"
            v-model="store.draft1"
            class="writing-textarea"
            :placeholder="writingPlaceholder"
            :disabled="mockWritingExpired"
            @input="handleInput"
          ></textarea>
          <textarea
            v-else
            v-model="store.draft2"
            class="writing-textarea"
            placeholder="根据评分反馈重写你的文章。优先处理任务回应、论证展开、衔接和语法准确性。"
            :disabled="mockWritingExpired"
          ></textarea>
          <p v-if="mockWritingExpired" class="writing-expired">模拟考试时间已结束，当前草稿已锁定。</p>
        </div>

        <div class="writing-actions">
          <button
            v-if="!store.hasScored && store.sessionMode !== 'mock'"
            data-test="submit-draft1"
            class="btn btn-submit"
            :disabled="store.wordCount1 < store.minWords || store.isScoring"
            @click="handleSubmitDraft1"
          >
            {{ store.isScoring ? 'AI 正在评分...' : '提交一稿，获取评分' }}
          </button>
          <template v-if="store.hasScored && store.sessionMode !== 'mock'">
            <button
              v-if="store.currentDraft === 'draft2'"
              data-test="submit-draft2"
              class="btn btn-submit"
              :disabled="store.wordCount2 < store.minWords || store.isScoring"
              @click="handleSubmitDraft2"
            >
              {{ store.isScoring ? 'AI 正在重新评分...' : '提交二稿，重新评分' }}
            </button>
            <button class="btn" @click="handleSaveLog">记录到错误日志</button>
            <button class="btn btn-secondary" @click="handleReset">换一道题</button>
          </template>
          <button
            v-if="canAdvanceMockTask"
            data-test="advance-mock-task"
            class="btn btn-secondary"
            type="button"
            @click="advanceMockTask"
          >
            完成 {{ store.currentPrompt.type === 'task1' ? 'Task 1' : 'Task 2' }}，进入下一题
          </button>
          <button
            v-if="canCompleteMockModule"
            data-test="complete-mock-module"
            class="btn"
            type="button"
            @click="completeMockModule"
          >
            完成写作，返回模考
          </button>
          <p v-if="store.scoringError" class="scoring-error">{{ store.scoringError }}</p>
        </div>

        <DraftDiffViewer
          v-if="store.hasScored && store.draft2"
          :draft1="store.draft1"
          :draft2="store.draft2"
        />
      </main>

      <aside class="writing-side">
        <div class="card session-card">
          <h2>任务导航</h2>
          <div class="task-nav">
            <span
              v-for="(prompt, index) in store.sessionPrompts"
              :key="prompt.id"
              :class="{ active: index === store.sessionIndex, done: index < store.sessionIndex }"
            >
              {{ prompt.type === 'task1' ? 'T1' : 'T2' }}
            </span>
          </div>
          <p>{{ store.sessionMode === 'mock' ? 'Task 1 建议 20 分钟，Task 2 建议 40 分钟。' : '实践模式可单独练 Task 1 或 Task 2。' }}</p>
        </div>
        <WritingRubricPanel
          :rubric="store.rubricResult"
          :isScoring="store.isScoring"
          :scoringStage="writingScoringStage"
          :elapsedSeconds="scoringElapsedSeconds"
          @saveErrorLog="handleSaveLog"
        />
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useWritingStore, type WritingSessionMode, type WritingTaskType } from '@/stores/writing'
import { useMockExamStore } from '@/stores/mockExam'
import WritingPromptCard from '@/components/writing/WritingPromptCard.vue'
import TimerPanel from '@/components/writing/TimerPanel.vue'
import WritingRubricPanel from '@/components/writing/WritingRubricPanel.vue'
import DraftDiffViewer from '@/components/writing/DraftDiffViewer.vue'
import { getWritingScoringStage } from '@/services/aiProgress'

const store = useWritingStore()
const mockExam = useMockExamStore()
const router = useRouter()
const writingTasks: { key: WritingTaskType; label: string; help: string }[] = [
  { key: 'task1', label: 'Task 1', help: '图表/流程/地图，建议 20 分钟' },
  { key: 'task2', label: 'Task 2', help: '议论文，建议 40 分钟' },
]
const showModeDialog = ref(false)
const modeDraft = ref<WritingSessionMode>(store.sessionMode)
const taskDraft = ref<WritingTaskType[]>([...store.selectedTasks])

const writingPlaceholder = `在此输入你的文章...

写作提示：
- 先写清楚立场句，不要只复述题目。
- 每个主体段只保留一个主论点。
- 解释要比例子更重要，例子服务于论证。
- 结论回扣立场，不引入新观点。`

let timerInterval: ReturnType<typeof setInterval> | null = null
let scoringInterval: ReturnType<typeof setInterval> | null = null
const scoringElapsedSeconds = ref(0)
const writingScoringStage = computed(() => getWritingScoringStage(scoringElapsedSeconds.value))
const isRunningWritingMock = computed(() =>
  store.sessionMode === 'mock' &&
  mockExam.status === 'running' &&
  mockExam.currentModule?.key === 'W'
)
const mockWritingExpired = computed(() => isRunningWritingMock.value && store.timeRemaining <= 0)
const hasEnoughWordsForCurrentTask = computed(() => store.wordCount1 >= store.minWords)
const canFinalizeCurrentMockTask = computed(() => hasEnoughWordsForCurrentTask.value || mockWritingExpired.value)
const canAdvanceMockTask = computed(() =>
  isRunningWritingMock.value &&
  canFinalizeCurrentMockTask.value &&
  store.sessionIndex < store.sessionPrompts.length - 1
)
const canCompleteMockModule = computed(() =>
  isRunningWritingMock.value &&
  canFinalizeCurrentMockTask.value &&
  store.sessionIndex === store.sessionPrompts.length - 1
)

function openModeDialog() {
  modeDraft.value = store.sessionMode
  taskDraft.value = [...store.selectedTasks]
  showModeDialog.value = true
}

function selectMode(mode: WritingSessionMode) {
  modeDraft.value = mode
  if (mode === 'mock') {
    taskDraft.value = ['task1', 'task2']
  } else if (taskDraft.value.length === 0) {
    taskDraft.value = ['task2']
  }
}

function toggleTask(task: WritingTaskType) {
  if (modeDraft.value === 'mock') return
  taskDraft.value = taskDraft.value.includes(task)
    ? taskDraft.value.filter(item => item !== task)
    : [...taskDraft.value, task].sort((a, b) => (a === 'task1' ? -1 : 1) - (b === 'task1' ? -1 : 1))
}

function startConfiguredSession() {
  clearTimerInterval()
  clearScoringInterval()
  store.configureSession(modeDraft.value, modeDraft.value === 'mock' ? ['task1', 'task2'] : taskDraft.value)
  showModeDialog.value = false
}

function clearTimerInterval() {
  if (!timerInterval) return
  clearInterval(timerInterval)
  timerInterval = null
}

function clearScoringInterval() {
  if (!scoringInterval) return
  clearInterval(scoringInterval)
  scoringInterval = null
}

function startTimerInterval() {
  if (timerInterval) return
  timerInterval = setInterval(() => {
    store.tick()
    if (!store.timerRunning) clearTimerInterval()
  }, 1000)
}

function handleStart() {
  if (store.timeRemaining < store.timerTotalSeconds) {
    store.resumeTimer()
  } else {
    store.startTimer()
  }
  startTimerInterval()
}

function handlePause() {
  if (store.sessionMode === 'mock') return
  store.pauseTimer()
  clearTimerInterval()
}

function handleReset() {
  clearTimerInterval()
  if (store.sessionMode === 'mock') {
    return
  }
  store.nextPrompt()
}

function handleInput() {
  if (mockWritingExpired.value) return
  if (!store.timerRunning && store.draft1.length > 0) {
    store.startTimer()
    startTimerInterval()
  }
}

async function handleSubmitDraft1() {
  await runScoring(() => store.submitDraft1())
}

async function handleSubmitDraft2() {
  await runScoring(() => store.submitDraft2())
}

async function runScoring(action: () => Promise<void>) {
  clearTimerInterval()
  scoringElapsedSeconds.value = 0
  clearScoringInterval()
  scoringInterval = setInterval(() => {
    scoringElapsedSeconds.value += 1
  }, 1000)
  try {
    await action()
  } finally {
    clearScoringInterval()
  }
}

async function handleSaveLog() {
  const saved = await store.saveErrorLog()
  alert(saved ? '已记录到错误日志。' : '暂无评分结果可记录。')
}

function advanceMockTask() {
  if (!store.completeCurrentMockTask()) return
  clearTimerInterval()
  clearScoringInterval()
  store.nextPrompt()
  if (store.timerRunning) startTimerInterval()
}

async function completeMockModule() {
  if (!store.completeCurrentMockTask()) return
  if (!store.allMockTasksComplete) return
  clearTimerInterval()
  clearScoringInterval()
  if (mockExam.completeCurrentModule('W')) {
    await router.push('/mock-tests')
  }
}

onUnmounted(() => {
  clearTimerInterval()
  clearScoringInterval()
})

onMounted(() => {
  mockExam.restoreMock()
  if (isRunningWritingMock.value && store.timerRunning) startTimerInterval()
})

watch(
  () => ({
    draft1: store.draft1,
    draft2: store.draft2,
    timeRemaining: store.timeRemaining,
    timerRunning: store.timerRunning,
    hasScored: store.hasScored,
    currentDraft: store.currentDraft,
    sessionIndex: store.sessionIndex,
    completedTasks: store.completedTasks,
    rubricResult: store.rubricResult,
  }),
  () => {
    if (isRunningWritingMock.value) mockExam.persistCurrentState()
  },
  { deep: true },
)
</script>

<style scoped>
.writing-page {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(320px, 0.72fr);
  gap: 1.25rem;
  align-items: start;
}

.header-tools {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.skill-status {
  min-width: 180px;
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
  width: min(620px, 100%);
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

.mode-tabs,
.part-grid {
  display: grid;
  gap: 0.5rem;
}

.mode-tabs {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.part-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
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

.part-grid label {
  display: grid;
  gap: 0.35rem;
  min-height: 108px;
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

.part-grid small {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.mode-actions {
  display: flex;
  justify-content: flex-end;
}

.writing-main,
.writing-side {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.writing-cbt-main {
  display: grid;
  grid-template-columns: minmax(300px, 0.88fr) minmax(420px, 1.12fr);
  align-items: start;
}

.writing-cbt-main :deep(.prompt-card) {
  grid-column: 1;
  grid-row: 1 / span 4;
  position: sticky;
  top: 1rem;
  max-height: calc(100vh - 7rem);
  overflow: auto;
}

.writing-cbt-main .writing-toolbar,
.writing-cbt-main .draft-tabs,
.writing-cbt-main .writing-area,
.writing-cbt-main .writing-actions {
  grid-column: 2;
}

.writing-cbt-main :deep(.diff-panel) {
  grid-column: 1 / -1;
}

.session-card {
  display: grid;
  gap: 0.65rem;
}

.session-card h2 {
  font-size: 1rem;
}

.session-card p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.task-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.45rem;
}

.task-nav span {
  display: grid;
  place-items: center;
  min-height: 34px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
}

.task-nav span.active {
  border-color: rgba(124, 140, 255, 0.48);
  background: rgba(124, 140, 255, 0.12);
  color: var(--text-primary);
}

.task-nav span.done {
  color: var(--success);
}

.writing-toolbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
}

.word-count-display {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
  margin-left: auto;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.word-count-num {
  color: var(--success);
  font-family: var(--font-mono);
  font-size: 1.35rem;
  font-weight: 700;
}

.word-count-display span:last-child {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.count-low {
  color: var(--danger);
}

.draft-tabs {
  align-items: center;
}

.draft-tabs span {
  margin-left: 0.35rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.writing-area {
  min-height: 460px;
}

.writing-textarea {
  width: 100%;
  min-height: 460px;
  padding: 1.1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: 0.95rem;
  line-height: 1.85;
  resize: vertical;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.writing-textarea:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}

.writing-textarea::placeholder {
  color: var(--text-muted);
}

.writing-expired {
  margin-top: 0.5rem;
  color: var(--warning);
  font-size: 0.8125rem;
}

.writing-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-submit {
  min-width: 190px;
}

.scoring-error {
  color: var(--danger);
  font-size: 0.875rem;
}

@media (max-width: 1240px) {
  .writing-page {
    grid-template-columns: 1fr;
  }

  .writing-cbt-main {
    grid-template-columns: minmax(300px, 0.9fr) minmax(420px, 1.1fr);
  }
}

@media (max-width: 768px) {
  .writing-cbt-main {
    display: flex;
  }

  .writing-cbt-main :deep(.prompt-card) {
    position: static;
    max-height: none;
    overflow: visible;
  }

  .header-tools {
    align-items: stretch;
    flex-direction: column;
  }
  .skill-status {
    text-align: left;
  }
  .mode-tabs,
  .part-grid {
    grid-template-columns: 1fr;
  }
  .writing-toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .word-count-display {
    margin-left: 0;
  }
}
</style>
