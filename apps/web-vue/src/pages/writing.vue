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
    </header>

    <section class="writing-page">
      <main class="writing-main">
        <WritingPromptCard :prompt="store.currentPrompt" :showChecklist="true" />

        <div class="writing-toolbar card">
          <TimerPanel
            :formatted="store.formattedTime"
            :color="store.timerColor"
            :isCritical="store.isTimerCritical"
            :running="store.timerRunning"
            :time="store.timeRemaining"
            :total="store.currentPrompt.timeLimitMin * 60"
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
            @input="handleInput"
          ></textarea>
          <textarea
            v-else
            v-model="store.draft2"
            class="writing-textarea"
            placeholder="根据评分反馈重写你的文章。优先处理任务回应、论证展开、衔接和语法准确性。"
          ></textarea>
        </div>

        <div class="writing-actions">
          <button
            v-if="!store.hasScored"
            class="btn btn-submit"
            :disabled="store.wordCount1 < store.minWords || store.isScoring"
            @click="handleSubmitDraft1"
          >
            {{ store.isScoring ? 'AI 正在评分...' : '提交一稿，获取评分' }}
          </button>
          <template v-if="store.hasScored">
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
          <p v-if="store.scoringError" class="scoring-error">{{ store.scoringError }}</p>
        </div>

        <DraftDiffViewer
          v-if="store.hasScored && store.draft2"
          :draft1="store.draft1"
          :draft2="store.draft2"
        />
      </main>

      <aside class="writing-side">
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
import { computed, onUnmounted, ref } from 'vue'
import { useWritingStore } from '@/stores/writing'
import WritingPromptCard from '@/components/writing/WritingPromptCard.vue'
import TimerPanel from '@/components/writing/TimerPanel.vue'
import WritingRubricPanel from '@/components/writing/WritingRubricPanel.vue'
import DraftDiffViewer from '@/components/writing/DraftDiffViewer.vue'
import { getWritingScoringStage } from '@/services/aiProgress'

const store = useWritingStore()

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
  if (store.timeRemaining < store.currentPrompt.timeLimitMin * 60) {
    store.resumeTimer()
  } else {
    store.startTimer()
  }
  startTimerInterval()
}

function handlePause() {
  store.pauseTimer()
  clearTimerInterval()
}

function handleReset() {
  clearTimerInterval()
  store.nextPrompt()
}

function handleInput() {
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

onUnmounted(() => {
  clearTimerInterval()
  clearScoringInterval()
})
</script>

<style scoped>
.writing-page {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(320px, 0.72fr);
  gap: 1.25rem;
  align-items: start;
}

.writing-main,
.writing-side {
  display: flex;
  flex-direction: column;
  gap: 1rem;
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
}

@media (max-width: 768px) {
  .writing-toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .word-count-display {
    margin-left: 0;
  }
}
</style>
