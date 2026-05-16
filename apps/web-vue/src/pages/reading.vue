<template>
  <div class="reading-page">
    <div class="reading-main">
      <!-- Phase: Skim -->
      <div v-if="store.phase === 'skim'" class="card skim-card">
        <h2 class="font-semibold">90秒略读</h2>
        <p class="text-sm text-muted mb">快速浏览文章标题和每段首句，把握整体结构和主题。</p>
        <div class="skim-timer">
          <span class="skim-timer-num">{{ store.formattedSkimTime }}</span>
        </div>
        <button class="btn" @click="handleStartSkim" v-if="!store.timerRunning">开始略读</button>
      </div>

      <PassageViewer
        :title="store.passage.title"
        :content="store.passage.content"
        :wordCount="store.passage.wordCount"
        :isSkimMode="store.phase === 'skim' && store.timerRunning"
        :formattedTime="store.formattedSkimTime"
      />

      <!-- Reading Timer -->
      <div v-if="store.phase === 'reading'" class="card timer-card">
        <div class="reading-timer">
          <span class="timer-label">阅读计时</span>
          <span class="timer-value" :class="{ urgent: store.readingTimeRemaining < 300 }">{{ store.formattedReadingTime }}</span>
        </div>
      </div>

      <!-- Questions -->
      <div v-if="store.phase === 'reading' || store.phase === 'review'" class="card">
        <h3 class="font-semibold mb">题目</h3>
        <div v-for="q in store.passage.questions" :key="q.id" class="q-item">
          <div class="q-header">
            <span class="q-num">Q{{ q.id }}</span>
            <span class="q-type">{{ q.type }}</span>
            <span class="q-para">段 {{ q.paragraphRef }}</span>
          </div>
          <p class="q-text">{{ q.question }}</p>
          <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" :placeholder="'答案…'" />
          <!-- Review: synonyms + correct/incorrect -->
          <div v-if="store.phase === 'review'" class="q-review">
            <span :class="isCorrect(q) ? 'q-correct' : 'q-wrong'">{{ isCorrect(q) ? '✓' : '✗' }} 正确答案: {{ q.correctAnswer }}</span>
            <SynonymChain v-if="!isCorrect(q)" :synonyms="q.synonyms" />
          </div>
        </div>
        <button v-if="store.phase === 'reading'" class="btn" @click="store.submitAnswers()">提交答案</button>
      </div>

      <div v-if="store.phase === 'review'" class="card">
        <div class="score-summary">
          <span class="font-semibold">得分</span>
          <span class="score-num">{{ store.correctCount }}/{{ store.totalCount }} ({{ store.score }}%)</span>
        </div>
        <button class="btn" @click="store.resetSession()" style="background: var(--color-surface-2); color: var(--color-text); margin-top: 0.75rem;">重新练习</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted } from 'vue'
import { useReadingStore } from '@/stores/reading'
import PassageViewer from '@/components/reading/PassageViewer.vue'
import SynonymChain from '@/components/reading/SynonymChain.vue'
import type { ReadingQuestion } from '@/stores/reading'

const store = useReadingStore()
let skimInterval: ReturnType<typeof setInterval> | null = null
let readInterval: ReturnType<typeof setInterval> | null = null

function handleStartSkim() {
  store.startSkim()
  skimInterval = setInterval(() => {
    store.tickSkim()
    if (store.phase === 'reading' && skimInterval) {
      clearInterval(skimInterval)
      readInterval = setInterval(() => store.tickReading(), 1000)
    }
  }, 1000)
}

function isCorrect(q: ReadingQuestion): boolean {
  return q.userAnswer.trim().toLowerCase() === q.correctAnswer.toLowerCase()
}

onUnmounted(() => {
  if (skimInterval) clearInterval(skimInterval)
  if (readInterval) clearInterval(readInterval)
})
</script>

<style scoped>
.reading-page { max-width: 900px; }
.reading-main { display: flex; flex-direction: column; gap: 1rem; }
.mb { margin-bottom: 0.75rem; }
.skim-card { text-align: center; }
.skim-timer { margin: 1rem 0; }
.skim-timer-num { font-family: var(--font-mono); font-size: 3rem; font-weight: 700; color: var(--color-amber); }
.reading-timer { display: flex; justify-content: space-between; align-items: center; }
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
.q-correct { color: var(--color-green); font-weight: 600; font-size: 0.75rem; }
.q-wrong { color: var(--color-red); font-weight: 600; font-size: 0.75rem; }
.score-summary { display: flex; justify-content: space-between; align-items: center; }
.score-num { font-family: var(--font-mono); font-size: 1.25rem; font-weight: 700; color: var(--color-primary-light); }
</style>
