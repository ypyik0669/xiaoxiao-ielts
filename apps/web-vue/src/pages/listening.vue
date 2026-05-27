<template>
  <div class="page-shell listening-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">听力训练</p>
        <h1 class="page-title">{{ store.section.title }}</h1>
        <p class="page-subtitle">{{ store.section.description }}</p>
      </div>
      <div class="skill-status">
        <span>{{ store.section.questions.length }} 题</span>
        <strong>{{ phaseLabel }}</strong>
      </div>
    </header>

    <section class="practice-layout">
      <main class="practice-main">
        <AudioPlayer
          :isPlaying="store.isPlaying"
          :hasPlayed="store.hasPlayed"
          :currentTime="store.playbackTime"
          :totalTime="playbackDuration"
          @play="handlePlay"
          @finish="handleFinish"
        />

        <div v-if="store.phase === 'playing' || (store.hasPlayed && store.phase === 'answering')" class="card">
          <div class="section-heading">
            <h2>笔记区</h2>
            <span class="status-pill">单次播放</span>
          </div>
          <textarea
            v-model="store.notes"
            class="notes-area"
            :placeholder="store.notesTemplate"
            :disabled="store.phase !== 'playing'"
          ></textarea>
        </div>

        <div v-if="store.phase === 'answering' || store.phase === 'review'" class="card">
          <div class="section-heading">
            <h2>作答区</h2>
            <span class="status-pill primary">{{ answeredCount }}/{{ store.section.questions.length }} 已答</span>
          </div>
          <div v-for="q in store.section.questions" :key="q.id" class="question-item">
            <label class="q-label">Q{{ q.id }}. {{ q.question }} <span>{{ q.type }}</span></label>
            <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" placeholder="输入你的答案..." />
          </div>
          <button
            v-if="store.phase === 'answering'"
            class="btn"
            :disabled="store.section.questions.some(q => !q.userAnswer.trim())"
            @click="handleSubmitAnswers"
          >
            提交答案
          </button>
        </div>

        <AnswerReview
          v-if="store.phase === 'review'"
          :questions="store.section.questions"
          :correct="store.correctCount"
          :total="store.totalCount"
          :score="store.score"
        />

        <div v-if="store.phase === 'review'" class="review-actions">
          <button class="btn btn-secondary" @click="handleReset">重新练习</button>
          <button class="btn" @click="store.nextSection()">下一组</button>
        </div>
      </main>

      <aside class="right-rail">
        <div class="card helper-card">
          <h2>本组目标</h2>
          <p>一次播放内抓住姓名、数字、地点和同义替换，不依赖反复回听补救。</p>
        </div>
        <div class="card helper-card">
          <h2>当前状态</h2>
          <div class="status-row"><span>阶段</span><strong>{{ phaseLabel }}</strong></div>
          <div class="status-row"><span>时长</span><strong>{{ playbackDuration }} 秒</strong></div>
          <div class="status-row"><span>已答</span><strong>{{ answeredCount }}/{{ store.section.questions.length }}</strong></div>
        </div>
        <div class="card helper-card">
          <h2>常见错误</h2>
          <ul>
            <li>数字和拼写没有提前预判。</li>
            <li>只听关键词，忽略同义替换。</li>
            <li>答案词性没有核对。</li>
          </ul>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useListeningStore } from '@/stores/listening'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'
import AnswerReview from '@/components/listening/AnswerReview.vue'
import {
  createProfessionalEnglishUtterance,
  getSpeechSynthesis,
  preloadEnglishVoices,
} from '@/services/speechSynthesis'

const store = useListeningStore()

let playInterval: ReturnType<typeof setInterval> | null = null
let finishTimeout: ReturnType<typeof setTimeout> | null = null
let utterance: SpeechSynthesisUtterance | null = null
let audioElement: HTMLAudioElement | null = null
const audioDuration = ref(0)

const playbackDuration = computed(() => {
  if (store.section.audioUrl && audioDuration.value > 0) return Math.ceil(audioDuration.value)
  return Math.max(15, Math.ceil(store.section.transcript.trim().split(/\s+/).filter(Boolean).length / 2.4))
})
const answeredCount = computed(() => store.section.questions.filter((question) => question.userAnswer.trim()).length)
const phaseLabel = computed(() => store.phase === 'playing' ? '播放中' : store.phase === 'answering' ? '作答中' : store.phase === 'review' ? '复盘中' : '待开始')

function clearPlaybackTimers() {
  if (playInterval) {
    clearInterval(playInterval)
    playInterval = null
  }
  if (finishTimeout) {
    clearTimeout(finishTimeout)
    finishTimeout = null
  }
}

function stopSpeech() {
  getSpeechSynthesis()?.cancel()
  utterance = null
}

function stopAudio() {
  if (!audioElement) return
  audioElement.pause()
  audioElement.removeAttribute('src')
  audioElement.load()
  audioElement = null
}

function completePlayback() {
  clearPlaybackTimers()
  stopSpeech()
  stopAudio()
  if (store.isPlaying) store.finishPlaying()
}

function handlePlay() {
  if (store.isPlaying || store.hasPlayed) return
  clearPlaybackTimers()
  store.startPlaying()
  if (startLicensedAudio()) return

  playInterval = setInterval(() => {
    store.tick()
    if (store.playbackTime >= playbackDuration.value) completePlayback()
  }, 1000)

  const synth = getSpeechSynthesis()
  if (synth) {
    stopSpeech()
    utterance = createProfessionalEnglishUtterance(store.section.transcript, synth)
    if (utterance) {
      utterance.onend = () => { utterance = null; completePlayback() }
      utterance.onerror = () => { utterance = null; completePlayback() }
      synth.speak(utterance)
    }
  }

  finishTimeout = setTimeout(() => completePlayback(), (playbackDuration.value + 2) * 1000)
}

function startLicensedAudio() {
  if (!store.section.audioUrl) return false
  stopAudio()
  audioElement = new Audio(store.section.audioUrl)
  audioElement.addEventListener('loadedmetadata', () => {
    audioDuration.value = Number.isFinite(audioElement?.duration) ? audioElement?.duration ?? 0 : 0
  }, { once: true })
  audioElement.addEventListener('timeupdate', () => {
    store.setPlaybackTime(audioElement?.currentTime ?? 0)
  })
  audioElement.addEventListener('ended', completePlayback, { once: true })
  audioElement.addEventListener('error', completePlayback, { once: true })
  void audioElement.play().catch(() => completePlayback())
  finishTimeout = setTimeout(() => completePlayback(), Math.max(60, playbackDuration.value + 10) * 1000)
  return true
}

function handleFinish() {
  completePlayback()
}

function handleSubmitAnswers() {
  handleFinish()
  store.submitAnswers()
}

function handleReset() {
  handleFinish()
  store.resetSession()
}

onMounted(() => {
  preloadEnglishVoices()
})

onUnmounted(() => {
  stopSpeech()
  stopAudio()
  clearPlaybackTimers()
})

watch(() => store.section.id, () => {
  audioDuration.value = 0
})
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

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.9rem;
}

.section-heading h2,
.helper-card h2 {
  font-size: 1rem;
}

.notes-area {
  width: 100%;
  min-height: 220px;
  padding: 0.9rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.7;
  resize: vertical;
}

.notes-area:focus,
.q-input:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}

.question-item {
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.question-item:last-of-type {
  border-bottom: none;
}

.q-label {
  display: block;
  margin-bottom: 0.45rem;
  color: var(--text-primary);
  font-size: 0.875rem;
  font-weight: 600;
}

.q-label span {
  margin-left: 0.35rem;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 500;
}

.q-input {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-elevated);
  color: var(--text-primary);
}

.q-input:disabled {
  opacity: 0.58;
}

.helper-card p,
.helper-card li {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.helper-card ul {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: 0.75rem;
  padding-left: 1rem;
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

.review-actions {
  display: flex;
  gap: 0.75rem;
}

@media (max-width: 768px) {
  .skill-status { text-align: left; }
}
</style>
