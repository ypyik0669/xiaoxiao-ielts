<template>
  <div class="listening-page">
    <section class="listening-hero card">
      <div>
        <span class="hero-label">听力训练</span>
        <h1>{{ store.section.title }}</h1>
        <p>{{ store.section.description }}</p>
      </div>
      <div class="hero-meta">
        <span>{{ store.section.questions.length }} 题</span>
        <span>{{ playbackDuration }} 秒</span>
        <span>{{ store.hasPlayed ? '已播放' : '待开始' }}</span>
      </div>
    </section>

    <div class="listening-layout">
      <div class="listening-main">
        <AudioPlayer :isPlaying="store.isPlaying" :hasPlayed="store.hasPlayed" :currentTime="store.playbackTime" :totalTime="playbackDuration" @play="handlePlay" @finish="handleFinish" />

        <div v-if="store.phase === 'playing' || (store.hasPlayed && store.phase === 'answering')" class="card">
          <h3 class="font-semibold mb">笔记区</h3>
          <textarea v-model="store.notes" class="notes-area" :placeholder="store.notesTemplate" :disabled="store.phase !== 'playing'"></textarea>
        </div>

        <div v-if="store.phase === 'answering' || store.phase === 'review'" class="card">
          <h3 class="font-semibold mb">作答区</h3>
          <div v-for="q in store.section.questions" :key="q.id" class="question-item">
            <label class="q-label">Q{{ q.id }}. {{ q.question }} ({{ q.type }})</label>
            <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" :placeholder="'输入你的答案…'" />
          </div>
          <button v-if="store.phase === 'answering'" class="btn" @click="handleSubmitAnswers" :disabled="store.section.questions.some(q => !q.userAnswer.trim())">提交答案</button>
        </div>

        <AnswerReview v-if="store.phase === 'review'" :questions="store.section.questions" :correct="store.correctCount" :total="store.totalCount" :score="store.score" />

        <div v-if="store.phase === 'review'" class="review-actions">
          <button class="btn btn-secondary" @click="handleReset">重新练习</button>
          <button class="btn" @click="store.nextSection()">下一组</button>
        </div>
      </div>

      <aside class="listening-side">
        <div class="card side-card">
          <h2>本组目标</h2>
          <p>一次播放内抓住姓名、数字、地点和同义替换，不靠反复回听补救。</p>
        </div>
        <div class="card side-card">
          <h2>当前状态</h2>
          <div class="status-row"><span>阶段</span><strong>{{ phaseLabel }}</strong></div>
          <div class="status-row"><span>已答</span><strong>{{ answeredCount }}/{{ store.section.questions.length }}</strong></div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted } from 'vue'
import { useListeningStore } from '@/stores/listening'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'
import AnswerReview from '@/components/listening/AnswerReview.vue'

const store = useListeningStore()
let playInterval: ReturnType<typeof setInterval> | null = null
let finishTimeout: ReturnType<typeof setTimeout> | null = null
let utterance: SpeechSynthesisUtterance | null = null
const playbackDuration = computed(() => Math.max(15, Math.ceil(store.section.transcript.trim().split(/\s+/).filter(Boolean).length / 2.4)))
const answeredCount = computed(() => store.section.questions.filter((question) => question.userAnswer.trim()).length)
const phaseLabel = computed(() => store.phase === 'playing' ? '播放中' : store.phase === 'answering' ? '作答中' : store.phase === 'review' ? '复盘中' : '待开始')
function clearPlaybackTimers() { if (playInterval) { clearInterval(playInterval); playInterval = null } if (finishTimeout) { clearTimeout(finishTimeout); finishTimeout = null } }
function stopSpeech() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); utterance = null }
function completePlayback() { clearPlaybackTimers(); if (store.isPlaying) store.finishPlaying() }
function handlePlay() {
  if (store.isPlaying || store.hasPlayed) return
  clearPlaybackTimers()
  store.startPlaying()
  playInterval = setInterval(() => { store.tick(); if (store.playbackTime >= playbackDuration.value) completePlayback() }, 1000)
  if ('SpeechSynthesisUtterance' in window && 'speechSynthesis' in window) {
    stopSpeech()
    utterance = new SpeechSynthesisUtterance(store.section.transcript)
    utterance.lang = 'en-US'
    utterance.rate = 0.95
    utterance.onend = () => { utterance = null; completePlayback() }
    utterance.onerror = () => { utterance = null; completePlayback() }
    window.speechSynthesis.speak(utterance)
  }
  finishTimeout = setTimeout(() => completePlayback(), (playbackDuration.value + 2) * 1000)
}
function handleFinish() { stopSpeech(); completePlayback() }
function handleSubmitAnswers() { handleFinish(); store.submitAnswers() }
function handleReset() { handleFinish(); store.resetSession() }
onUnmounted(() => { stopSpeech(); clearPlaybackTimers() })
</script>

<style scoped>
.listening-page { display: flex; flex-direction: column; gap: 1rem; }
.listening-hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; background: radial-gradient(circle at top right, rgba(91, 156, 240, 0.16), transparent 28%), var(--color-surface); }
.hero-label { display: inline-block; margin-bottom: 0.25rem; color: var(--color-listening); font-size: 0.75rem; font-weight: 600; }
.listening-hero h1 { font-size: 1.375rem; }
.listening-hero p { color: var(--color-text-secondary); }
.hero-meta { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; }
.hero-meta span { padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-surface-2); color: var(--color-text-secondary); font-size: 0.75rem; }
.listening-layout { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(280px, 0.55fr); gap: 1rem; align-items: start; }
.listening-main, .listening-side { display: flex; flex-direction: column; gap: 1rem; }
.mb { margin-bottom: 0.75rem; }
.notes-area { width: 100%; min-height: 200px; padding: 0.75rem; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); font-family: var(--font-mono); font-size: 0.8125rem; line-height: 1.6; resize: vertical; }
.notes-area:focus, .q-input:focus { outline: none; border-color: var(--color-primary); }
.question-item { margin-bottom: 0.75rem; }
.q-label { display: block; font-size: 0.8125rem; margin-bottom: 0.25rem; }
.q-input { width: 100%; padding: 0.5rem; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); font-size: 0.875rem; }
.q-input:disabled { opacity: 0.5; }
.side-card h2 { margin-bottom: 0.5rem; font-size: 1rem; }
.side-card p { color: var(--color-text-secondary); font-size: 0.875rem; }
.status-row { display: flex; justify-content: space-between; gap: 1rem; font-size: 0.875rem; }
.status-row + .status-row { margin-top: 0.5rem; }
.status-row span { color: var(--color-text-muted); }
.review-actions { display: flex; gap: 0.5rem; }
.btn-secondary { background: var(--color-surface-2); color: var(--color-text); border: 1px solid var(--color-border); }
@media (max-width: 1024px) { .listening-layout { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .listening-hero { align-items: flex-start; flex-direction: column; } .hero-meta { justify-content: flex-start; } }
</style>
