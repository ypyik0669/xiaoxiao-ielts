<template>
  <div class="writing-page">
    <!-- Left: Main writing workspace (2/3) -->
    <div class="writing-main">
      <WritingPromptCard :prompt="store.currentPrompt" :showChecklist="true" />

      <!-- Timer + Word Count toolbar -->
      <div class="writing-toolbar">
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
          <span class="text-xs text-muted">/ {{ store.minWords }} 词</span>
        </div>
      </div>

      <!-- Draft Tabs (一稿 / 二稿) -->
      <div class="draft-tabs">
        <button
          class="draft-tab"
          :class="{ active: store.currentDraft === 'draft1' }"
          @click="store.currentDraft = 'draft1'"
        >
          一稿
          <span v-if="store.wordCount1 > 0" class="tab-wc">{{ store.wordCount1 }}词</span>
        </button>
        <button
          class="draft-tab"
          :class="{ active: store.currentDraft === 'draft2' }"
          :disabled="!store.hasScored"
          @click="store.currentDraft = 'draft2'"
        >
          二稿
          <span v-if="store.wordCount2 > 0" class="tab-wc">{{ store.wordCount2 }}词</span>
        </button>
      </div>

      <!-- Writing Area -->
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
          placeholder="根据评分反馈重写你的文章…优化论证展开、词汇多样性和语法准确性。"
        ></textarea>
      </div>

      <!-- Action Buttons -->
      <div class="writing-actions">
        <button
          v-if="!store.hasScored"
          class="btn btn-submit"
          :disabled="store.wordCount1 < store.minWords || store.isScoring"
          @click="handleSubmitDraft1"
        >
          {{ store.isScoring ? '评分中...' : '提交一稿 · 获取评分' }}
        </button>
        <p v-if="store.scoringError" class="scoring-error text-sm">{{ store.scoringError }}</p>
        <template v-else>
          <button class="btn btn-submit" @click="handleSaveLog">
            记录到错误日志
          </button>
          <button class="btn btn-secondary" @click="handleReset">
            换一道题
          </button>
        </template>
      </div>

      <!-- Draft Comparison (shown after both drafts exist) -->
      <DraftDiffViewer
        v-if="store.hasScored && store.draft2"
        :draft1="store.draft1"
        :draft2="store.draft2"
      />
    </div>

    <!-- Right: Rubric Panel (1/3) -->
    <div class="writing-side">
      <WritingRubricPanel
        :rubric="store.rubricResult"
        :isScoring="store.isScoring"
        :scoringStage="writingScoringStage"
        :elapsedSeconds="scoringElapsedSeconds"
        @saveErrorLog="handleSaveLog"
      />
    </div>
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

const writingPlaceholder = `在此输入你的文章…

写作提示：
• 先写立场句（Introduction）——明确你的观点
• 每段一个主论点（Body 1 / Body 2）——不要混在一起
• 给出解释和例子——不是只给观点
• 结论回扣立场——不要引入新观点`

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
    if (!store.timerRunning) {
      clearTimerInterval()
    }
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
  clearTimerInterval()
  scoringElapsedSeconds.value = 0
  clearScoringInterval()
  scoringInterval = setInterval(() => {
    scoringElapsedSeconds.value += 1
  }, 1000)
  try {
    await store.submitDraft1()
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
  grid-template-columns: minmax(640px, 1.7fr) minmax(320px, 0.72fr);
  gap: 1.25rem;
  align-items: start;
}

.writing-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.writing-toolbar {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.word-count-display {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.word-count-num {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-green);
}

.count-low {
  color: var(--color-red);
}

/* Draft Tabs */
.draft-tabs {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--color-border);
}

.draft-tab {
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s;
  font-family: var(--font-body);
}

.draft-tab.active {
  color: var(--color-text);
  border-bottom-color: var(--color-primary);
}

.draft-tab:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tab-wc {
  font-size: 0.6875rem;
  color: var(--color-text-muted);
  margin-left: 0.375rem;
}

/* Writing Area */
.writing-area {
  min-height: 400px;
}

.writing-textarea {
  width: 100%;
  min-height: 400px;
  padding: 1rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.8;
  resize: vertical;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.writing-textarea:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.writing-textarea::placeholder {
  color: var(--color-text-muted);
  font-family: var(--font-body);
  font-size: 0.8125rem;
}

/* Actions */
.writing-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.scoring-error {
  color: var(--color-red);
}

.btn-submit {
  padding: 0.75rem 2rem;
  font-size: 1rem;
}

.btn-secondary {
  padding: 0.75rem 2rem;
  font-size: 1rem;
  background: var(--color-surface-2);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover {
  background: var(--color-border);
}

/* Responsive */
@media (max-width: 1024px) {
  .writing-page {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .writing-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
