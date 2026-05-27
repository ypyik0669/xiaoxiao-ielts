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
        <span>{{ store.passage.wordCount }} 词</span>
        <strong>{{ phaseLabel }}</strong>
      </div>
    </header>

    <section class="practice-layout">
      <main class="practice-main">
        <div v-if="store.phase === 'skim'" class="hero-panel skim-card">
          <div>
            <span class="status-pill primary">90 秒略读</span>
            <h2>先看标题和段首句。</h2>
            <p>把握文章结构和主题，再进入精读作答。</p>
          </div>
          <div class="skim-timer">{{ store.formattedSkimTime }}</div>
          <button v-if="!store.timerRunning" class="btn" @click="handleStartSkim">开始略读</button>
        </div>

        <PassageViewer
          :title="store.passage.title"
          :content="store.passage.content"
          :wordCount="store.passage.wordCount"
          :isSkimMode="store.phase === 'skim' && store.timerRunning"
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
          <div v-for="q in store.passage.questions" :key="q.id" class="q-item">
            <div class="q-header">
              <span>Q{{ q.id }}</span>
              <span>{{ q.type }}</span>
              <span>段 {{ q.paragraphRef }}</span>
            </div>
            <p>{{ q.question }}</p>
            <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" placeholder="答案..." />
            <div v-if="store.phase === 'review'" class="q-review">
              <span :class="isCorrect(q) ? 'q-correct' : 'q-wrong'">
                {{ isCorrect(q) ? '正确' : '需要复盘' }}：{{ q.correctAnswer }}
              </span>
              <SynonymChain v-if="!isCorrect(q)" :synonyms="q.synonyms" />
            </div>
          </div>
          <button v-if="store.phase === 'reading'" class="btn" @click="handleSubmitAnswers">提交答案</button>
          <button v-else class="btn btn-secondary" @click="store.nextPassage()">下一篇</button>
        </div>

        <div v-if="store.phase === 'review'" class="card score-card">
          <div>
            <span>本次得分</span>
            <strong>{{ store.correctCount }}/{{ store.totalCount }} ({{ store.score }}%)</strong>
          </div>
          <button class="btn btn-secondary" @click="handleReset">重新练习</button>
        </div>
      </main>

      <aside class="right-rail">
        <div class="card helper-card">
          <h2>练习目标</h2>
          <p>90 秒内识别主题句，随后用题干关键词快速定位，而不是反复从头找答案。</p>
        </div>
        <div class="card helper-card">
          <h2>当前节奏</h2>
          <div class="status-row"><span>模式</span><strong>{{ phaseLabel }}</strong></div>
          <div class="status-row"><span>剩余时间</span><strong>{{ store.formattedReadingTime }}</strong></div>
        </div>
        <div class="card helper-card">
          <h2>下一步建议</h2>
          <p>如果错题集中在同义替换，结束后把替换词组加入闪卡。</p>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted } from 'vue'
import { useReadingStore } from '@/stores/reading'
import PassageViewer from '@/components/reading/PassageViewer.vue'
import SynonymChain from '@/components/reading/SynonymChain.vue'
import type { ReadingQuestion } from '@/stores/reading'
import { isIeltsAnswerCorrect } from '@/services/ieltsAnswer'

const store = useReadingStore()

let skimInterval: ReturnType<typeof setInterval> | null = null
let readInterval: ReturnType<typeof setInterval> | null = null

const phaseLabel = computed(() => store.phase === 'skim' ? '略读阶段' : store.phase === 'reading' ? '作答阶段' : '复盘阶段')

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

function handleSubmitAnswers() {
  clearTimers()
  store.submitAnswers()
}

function handleReset() {
  clearTimers()
  store.resetSession()
}

function isCorrect(q: ReadingQuestion): boolean {
  return isIeltsAnswerCorrect(q.userAnswer, q.correctAnswer)
}

onUnmounted(() => clearTimers())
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

.practice-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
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

@media (max-width: 840px) {
  .skim-card {
    grid-template-columns: 1fr;
  }
  .skill-status { text-align: left; }
}
</style>
