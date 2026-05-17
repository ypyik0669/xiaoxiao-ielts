<template>
  <div class="reading-page">
    <section class="reading-hero card">
      <div>
        <span class="hero-label">阅读训练</span>
        <h1>{{ store.passage.title }}</h1>
        <p>先抓结构，再做定位，避免把时间花在逐词硬读上。</p>
      </div>
      <div class="hero-meta">
        <span>{{ store.passage.wordCount }} 词</span>
        <span>{{ store.passage.questions.length }} 题</span>
        <span>{{ phaseLabel }}</span>
      </div>
    </section>

    <div class="reading-layout">
      <div class="reading-main">
        <div v-if="store.phase === 'skim'" class="card skim-card">
          <h2 class="font-semibold">90秒略读</h2>
          <p class="text-sm text-muted mb">快速浏览文章标题和每段首句，把握整体结构和主题。</p>
          <div class="skim-timer"><span class="skim-timer-num">{{ store.formattedSkimTime }}</span></div>
          <button class="btn" @click="handleStartSkim" v-if="!store.timerRunning">开始略读</button>
        </div>

        <PassageViewer :title="store.passage.title" :content="store.passage.content" :wordCount="store.passage.wordCount" :isSkimMode="store.phase === 'skim' && store.timerRunning" :formattedTime="store.formattedSkimTime" />

        <div v-if="store.phase === 'reading'" class="card timer-card">
          <div class="reading-timer"><span class="timer-label">阅读计时</span><span class="timer-value" :class="{ urgent: store.readingTimeRemaining < 300 }">{{ store.formattedReadingTime }}</span></div>
        </div>

        <div v-if="store.phase === 'reading' || store.phase === 'review'" class="card">
          <h3 class="font-semibold mb">题目</h3>
          <div v-for="q in store.passage.questions" :key="q.id" class="q-item">
            <div class="q-header"><span class="q-num">Q{{ q.id }}</span><span class="q-type">{{ q.type }}</span><span class="q-para">段 {{ q.paragraphRef }}</span></div>
            <p class="q-text">{{ q.question }}</p>
            <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" :placeholder="'答案…'" />
            <div v-if="store.phase === 'review'" class="q-review">
              <span :class="isCorrect(q) ? 'q-correct' : 'q-wrong'">{{ isCorrect(q) ? '✓' : '✗' }} 正确答案: {{ q.correctAnswer }}</span>
              <SynonymChain v-if="!isCorrect(q)" :synonyms="q.synonyms" />
            </div>
          </div>
          <button v-if="store.phase === 'reading'" class="btn" @click="handleSubmitAnswers">提交答案</button>
          <button v-else class="btn btn-secondary" @click="store.nextPassage()">下一篇</button>
        </div>

        <div v-if="store.phase === 'review'" class="card">
          <div class="score-summary"><span class="font-semibold">得分</span><span class="score-num">{{ store.correctCount }}/{{ store.totalCount }} ({{ store.score }}%)</span></div>
          <button class="btn btn-secondary reset-btn" @click="handleReset">重新练习</button>
        </div>
      </div>

      <aside class="reading-side">
        <div class="card side-card"><h2>练习目标</h2><p>90 秒内识别主题句，随后用题干关键词快速定位，而不是反复从头找答案。</p></div>
        <div class="card side-card">
          <h2>当前节奏</h2>
          <div class="status-row"><span>模式</span><strong>{{ phaseLabel }}</strong></div>
          <div class="status-row"><span>剩余时间</span><strong>{{ store.formattedReadingTime }}</strong></div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted } from 'vue'
import { useReadingStore } from '@/stores/reading'
import PassageViewer from '@/components/reading/PassageViewer.vue'
import SynonymChain from '@/components/reading/SynonymChain.vue'
import type { ReadingQuestion } from '@/stores/reading'
const store = useReadingStore()
let skimInterval: ReturnType<typeof setInterval> | null = null
let readInterval: ReturnType<typeof setInterval> | null = null
const phaseLabel = computed(() => store.phase === 'skim' ? '略读阶段' : store.phase === 'reading' ? '精读阶段' : '复盘阶段')
function clearSkimInterval() { if (!skimInterval) return; clearInterval(skimInterval); skimInterval = null }
function clearReadInterval() { if (!readInterval) return; clearInterval(readInterval); readInterval = null }
function clearTimers() { clearSkimInterval(); clearReadInterval() }
function startReadingInterval() { if (readInterval) return; readInterval = setInterval(() => { store.tickReading(); if (store.phase !== 'reading' || !store.timerRunning) clearReadInterval() }, 1000) }
function handleStartSkim() { clearTimers(); store.startSkim(); skimInterval = setInterval(() => { store.tickSkim(); if (store.phase === 'reading') { clearSkimInterval(); startReadingInterval() } }, 1000) }
function handleSubmitAnswers() { clearTimers(); store.submitAnswers() }
function handleReset() { clearTimers(); store.resetSession() }
function isCorrect(q: ReadingQuestion): boolean { return q.userAnswer.trim().toLowerCase() === q.correctAnswer.toLowerCase() }
onUnmounted(() => clearTimers())
</script>

<style scoped>
.reading-page { display: flex; flex-direction: column; gap: 1rem; }
.reading-hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; background: radial-gradient(circle at top right, rgba(160, 91, 240, 0.16), transparent 28%), var(--color-surface); }
.hero-label { display: inline-block; margin-bottom: 0.25rem; color: var(--color-reading); font-size: 0.75rem; font-weight: 600; }
.reading-hero h1 { font-size: 1.375rem; }
.reading-hero p { color: var(--color-text-secondary); }
.hero-meta { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; }
.hero-meta span { padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-surface-2); color: var(--color-text-secondary); font-size: 0.75rem; }
.reading-layout { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.5fr); gap: 1rem; align-items: start; }
.reading-main, .reading-side { display: flex; flex-direction: column; gap: 1rem; }
.mb { margin-bottom: 0.75rem; }
.skim-card { text-align: center; }
.skim-timer { margin: 1rem 0; }
.skim-timer-num { font-family: var(--font-mono); font-size: 3rem; font-weight: 700; color: var(--color-amber); }
.reading-timer, .score-summary, .status-row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.timer-value { font-family: var(--font-mono); font-size: 1.5rem; font-weight: 600; color: var(--color-green); }
.timer-value.urgent { color: var(--color-red); animation: timerPulse 1s ease-in-out infinite; }
.q-item { padding: 0.75rem; margin-bottom: 0.5rem; background: var(--color-surface-2); border-radius: var(--radius-sm); }
.q-header { display: flex; gap: 0.5rem; margin-bottom: 0.25rem; }
.q-num { font-weight: 600; font-size: 0.8125rem; }
.q-type { font-size: 0.6875rem; color: var(--color-primary-light); }
.q-para { font-size: 0.6875rem; color: var(--color-text-muted); margin-left: auto; }
.q-text { font-size: 0.8125rem; margin-bottom: 0.5rem; }
.q-input { width: 100%; padding: 0.5rem; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); font-size: 0.875rem; }
.q-input:focus { outline: none; border-color: var(--color-primary); }
.q-input:disabled { opacity: 0.5; background: var(--color-surface); }
.q-review { margin-top: 0.5rem; }
.q-correct, .q-wrong { font-weight: 600; font-size: 0.75rem; }
.q-correct { color: var(--color-green); }
.q-wrong { color: var(--color-red); }
.score-num { font-family: var(--font-mono); font-size: 1.25rem; font-weight: 700; color: var(--color-primary-light); }
.btn-secondary { margin-left: 0.5rem; background: var(--color-surface-2); color: var(--color-text); border: 1px solid var(--color-border); }
.reset-btn { margin-top: 0.75rem; margin-left: 0; }
.side-card h2 { margin-bottom: 0.5rem; font-size: 1rem; }
.side-card p { color: var(--color-text-secondary); font-size: 0.875rem; }
.status-row + .status-row { margin-top: 0.5rem; }
.status-row span { color: var(--color-text-muted); }
@media (max-width: 1024px) { .reading-layout { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .reading-hero { align-items: flex-start; flex-direction: column; } .hero-meta { justify-content: flex-start; } }
</style>
