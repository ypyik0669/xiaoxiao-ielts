<template>
  <div class="page-shell listening-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">听力训练</p>
        <h1 class="page-title">{{ store.section.title }}</h1>
        <p class="page-subtitle">{{ store.section.description }}</p>
      </div>
      <div class="skill-status">
        <span>{{ store.sessionLabel }}</span>
        <strong>{{ phaseLabel }}</strong>
      </div>
      <button v-if="store.sessionMode !== 'mock'" class="btn btn-secondary" type="button" @click="openModeDialog">选择模式</button>
    </header>

    <section v-if="showModeDialog" class="mode-backdrop" role="dialog" aria-modal="true" aria-label="选择听力练习模式">
      <div class="card mode-dialog">
        <div class="mode-header">
          <div>
            <span class="status-pill primary">Listening setup</span>
            <h2>选择听力模式</h2>
          </div>
          <button class="btn btn-secondary" type="button" @click="showModeDialog = false">关闭</button>
        </div>

        <div class="mode-tabs">
          <button type="button" :class="{ active: modeDraft === 'practice' }" @click="selectMode('practice')">实践模式</button>
          <button type="button" :class="{ active: modeDraft === 'mock' }" @click="selectMode('mock')">模拟考试模式</button>
        </div>

        <div class="part-grid">
          <label v-for="part in listeningParts" :key="part" :class="{ locked: modeDraft === 'mock' }">
            <input
              type="checkbox"
              :checked="modeDraft === 'mock' || partDraft.includes(part)"
              :disabled="modeDraft === 'mock'"
              @change="togglePart(part)"
            />
            <span>Part {{ part }}</span>
            <small>{{ part === 1 ? '日常对话' : part === 2 ? '独白信息' : part === 3 ? '学术讨论' : '学术讲座' }}</small>
          </label>
        </div>

        <label class="time-field">
          <span>{{ modeDraft === 'mock' ? '固定考试时间' : '练习时间（分钟）' }}</span>
          <input v-model.number="minuteDraft" type="number" min="5" max="60" :disabled="modeDraft === 'mock'" />
        </label>

        <div class="mode-actions">
          <button class="btn" type="button" :disabled="modeDraft === 'practice' && partDraft.length === 0" @click="startConfiguredSession">
            开始这一组
          </button>
        </div>
      </div>
    </section>

    <section class="practice-layout">
      <main class="practice-main">
        <AudioPlayer
          :isPlaying="store.isPlaying"
          :hasPlayed="store.hasPlayed"
          :hasStarted="playbackStarted"
          :currentTime="store.playbackTime"
          :totalTime="playbackDuration"
          :canFinish="false"
          :canPause="true"
          :canSeek="canControlPlayback"
          :description="playbackDescription"
          @play="handlePlay"
          @pause="handlePause"
          @seek="handleSeek"
          @finish="handleFinish"
        />
        <p v-if="showPlaybackVoiceStatus" class="playback-status" :class="{ warning: playbackVoiceQuality === 'basic' }">
          {{ playbackVoiceStatus }}
        </p>
        <p v-if="playbackError" class="playback-error">{{ playbackError }}</p>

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

        <div v-if="store.phase === 'playing' || store.phase === 'answering' || store.phase === 'review'" class="card">
          <div class="section-heading">
            <h2>作答区</h2>
            <span class="status-pill primary">{{ answeredCount }}/{{ store.section.questions.length }} 已答</span>
          </div>
          <div v-for="q in store.section.questions" :id="`listening-q-${q.id}`" :key="q.id" class="question-item">
            <label class="q-label">Q{{ q.id }}. {{ q.question }} <span>{{ q.type }}</span></label>
            <input v-model="q.userAnswer" class="q-input" :disabled="store.phase === 'review'" placeholder="输入你的答案..." />
          </div>
        </div>

        <AnswerReview
          v-if="store.phase === 'review' && store.sessionMode !== 'mock'"
          :questions="listeningReviewQuestions"
          :correct="store.correctCount"
          :total="store.totalCount"
          :score="store.score"
        />

        <div v-if="store.phase === 'review'" class="review-actions">
          <button v-if="store.sessionMode !== 'mock'" class="btn btn-secondary" @click="handleReset">重新练习</button>
          <button v-if="store.sessionMode !== 'mock'" class="btn" @click="store.nextSection()">下一组</button>
          <button v-if="canAdvanceMockSection" class="btn btn-secondary" @click="advanceMockSection">完成当前 Part，进入下一 Part</button>
          <button v-if="canCompleteMockModule" class="btn" @click="completeMockModule">完成听力，返回模考</button>
        </div>
      </main>

      <aside class="right-rail">
        <div class="card helper-card">
          <h2>本组目标</h2>
          <p>一次播放内抓住姓名、数字、地点和同义替换，不依赖反复回听补救。</p>
        </div>
        <div class="card helper-card">
          <h2>当前状态</h2>
          <div class="status-row"><span>模式</span><strong>{{ store.sessionMode === 'mock' ? '模拟考试' : '实践模式' }}</strong></div>
          <div class="status-row"><span>Part</span><strong>{{ store.sessionIndex + 1 }}/{{ store.sessionSections.length }}</strong></div>
          <div class="status-row"><span>阶段</span><strong>{{ phaseLabel }}</strong></div>
          <div class="status-row"><span>时长</span><strong>{{ playbackDuration }} 秒</strong></div>
          <div class="status-row"><span>已答</span><strong>{{ answeredCount }}/{{ store.section.questions.length }}</strong></div>
        </div>
        <div class="card helper-card">
          <h2>题号导航</h2>
          <div class="part-nav">
            <span
              v-for="(item, index) in store.sessionSections"
              :key="item.id"
              :class="{ active: index === store.sessionIndex, done: index < store.sessionIndex }"
            >
              P{{ item.sectionNumber }}
            </span>
          </div>
          <p>{{ answeredCount }}/{{ store.section.questions.length }} answered · {{ store.sessionQuestionTotal }} total in session</p>
        </div>
        <ExamAnswerSheet
          v-if="store.phase === 'answering' || store.phase === 'review'"
          title="听力答题卡"
          :questions="answerSheetQuestions"
          :readonly="store.phase === 'review'"
          submitLabel="提交听力答案"
          @jump="scrollToQuestion"
          @submit="handleSubmitAnswers"
        />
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
import { useRouter } from 'vue-router'
import { useListeningStore, type ListeningPart, type ListeningSessionMode } from '@/stores/listening'
import { useMockExamStore } from '@/stores/mockExam'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'
import AnswerReview from '@/components/listening/AnswerReview.vue'
import ExamAnswerSheet from '@/components/exam/ExamAnswerSheet.vue'
import {
  createProfessionalListeningUtterances,
  describeProfessionalEnglishVoiceStatus,
  estimateProfessionalListeningDuration,
  getSpeechSynthesis,
  preloadEnglishVoices,
  waitForEnglishVoices,
} from '@/services/speechSynthesis'
import { evaluateListeningAnswers, type ListeningReviewQuestion } from '@/services/objectiveAnswerKeys'
import { getListeningPlaybackScript } from '@/services/listeningPlayback'

const store = useListeningStore()
const mockExam = useMockExamStore()
const router = useRouter()
const listeningParts: ListeningPart[] = [1, 2, 3, 4]
const showModeDialog = ref(false)
const modeDraft = ref<ListeningSessionMode>(store.sessionMode)
const partDraft = ref<ListeningPart[]>([...store.selectedParts])
const minuteDraft = ref(store.sessionMinutes)
const playbackError = ref('')
const playbackVoiceStatus = ref('')
const playbackVoiceQuality = ref<'professional' | 'basic' | 'missing'>('missing')
const playbackScript = ref('')
const listeningReviewQuestions = ref<ListeningReviewQuestion[]>([])
const LISTENING_AUDIO_PLAYBACK_RATE = 0.9

let playInterval: ReturnType<typeof setInterval> | null = null
let finishTimeout: ReturnType<typeof setTimeout> | null = null
let pauseTimeout: ReturnType<typeof setTimeout> | null = null
let startupTimeout: ReturnType<typeof setTimeout> | null = null
let utterances: SpeechSynthesisUtterance[] = []
let audioElement: HTMLAudioElement | null = null
const audioDuration = ref(0)
let speechCanceling = false
let speechPlaybackHasStarted = false

const playbackDuration = computed(() => {
  if (store.section.audioUrl && audioDuration.value > 0) return Math.ceil(audioDuration.value)
  return estimateProfessionalListeningDuration(playbackScript.value)
})
const playbackStarted = computed(() =>
  store.isPlaying || store.hasPlayed || store.phase === 'playing' || store.playbackTime > 0
)
const canControlPlayback = computed(() => Boolean(store.section.audioUrl && hasAudioElementSupport()))
const showPlaybackVoiceStatus = computed(() => Boolean(playbackVoiceStatus.value) && !canControlPlayback.value)
const playbackDescription = computed(() =>
  store.section.audioUrl && hasAudioElementSupport()
    ? `高质量英文音频 · ${LISTENING_AUDIO_PLAYBACK_RATE.toFixed(2)}x 语速 · 可暂停/5秒跳转`
    : playbackVoiceStatus.value
      ? `${playbackVoiceStatus.value} · 可暂停`
      : '专业英文语音 · 可暂停'
)
const answeredCount = computed(() => store.section.questions.filter((question) => question.userAnswer.trim()).length)
const answerSheetQuestions = computed(() =>
  store.sessionMode === 'mock'
    ? store.sessionSections.flatMap((section, sectionIndex) => {
        const offset = store.sessionSections
          .slice(0, sectionIndex)
          .reduce((sum, item) => sum + item.questions.length, 0)
        return section.questions.map((question, questionIndex) => ({
          id: `${sectionIndex}:${question.id}`,
          label: String(offset + questionIndex + 1),
          answered: Boolean(readSessionAnswer(sectionIndex, question.id).trim()),
        }))
      })
    : store.section.questions.map(question => ({
        id: question.id,
        label: `Q${question.id}`,
        answered: Boolean(question.userAnswer.trim()),
      }))
)
const canCompleteMockModule = computed(() =>
  store.phase === 'review' &&
  isRunningListeningMock.value &&
  store.sessionIndex === store.sessionSections.length - 1
)
const canAdvanceMockSection = computed(() =>
  store.phase === 'review' &&
  isRunningListeningMock.value &&
  store.sessionIndex < store.sessionSections.length - 1
)
const isRunningListeningMock = computed(() =>
  store.sessionMode === 'mock' &&
  mockExam.status === 'running' &&
  mockExam.currentModule?.key === 'L'
)
const phaseLabel = computed(() => {
  if (store.phase === 'playing') return store.isPlaying ? '播放中' : '已暂停'
  if (store.phase === 'answering') return '作答中'
  if (store.phase === 'review') return '复盘中'
  return '待开始'
})

function openModeDialog() {
  modeDraft.value = store.sessionMode
  partDraft.value = [...store.selectedParts]
  minuteDraft.value = store.sessionMode === 'mock' ? 32 : store.sessionMinutes
  showModeDialog.value = true
}

function selectMode(mode: ListeningSessionMode) {
  modeDraft.value = mode
  if (mode === 'mock') {
    minuteDraft.value = 32
    partDraft.value = [...listeningParts]
  } else if (partDraft.value.length === 0) {
    partDraft.value = [1]
    minuteDraft.value = 8
  }
}

function togglePart(part: ListeningPart) {
  if (modeDraft.value === 'mock') return
  partDraft.value = partDraft.value.includes(part)
    ? partDraft.value.filter(item => item !== part)
    : [...partDraft.value, part].sort((a, b) => a - b)
}

function startConfiguredSession() {
  clearPlaybackTimers()
  stopSpeech()
  stopAudio()
  store.configureSession(modeDraft.value, modeDraft.value === 'mock' ? listeningParts : partDraft.value, minuteDraft.value)
  showModeDialog.value = false
}

function clearPlaybackTimers() {
  if (playInterval) {
    clearInterval(playInterval)
    playInterval = null
  }
  if (finishTimeout) {
    clearTimeout(finishTimeout)
    finishTimeout = null
  }
  if (pauseTimeout) {
    clearTimeout(pauseTimeout)
    pauseTimeout = null
  }
  clearStartupTimer()
}

function stopSpeech() {
  speechCanceling = true
  getSpeechSynthesis()?.cancel()
  utterances = []
  speechPlaybackHasStarted = false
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
  if (!store.hasPlayed && store.phase === 'playing') store.finishPlaying()
}

function failPlayback(message: string) {
  clearPlaybackTimers()
  stopSpeech()
  stopAudio()
  playbackError.value = message
  store.resetPlaybackState()
}

async function handlePlay() {
  if (store.hasPlayed) return
  if (audioElement && store.phase === 'playing' && !store.isPlaying) {
    resumeAudioPlayback()
    return
  }
  if (store.phase === 'playing' && !store.isPlaying && utterances.length) {
    resumeSpeechPlayback()
    return
  }
  if (store.isPlaying) return
  clearPlaybackTimers()
  playbackError.value = ''
  if (shouldUseLicensedAudio()) {
    store.startPlaying()
    if (!startLicensedAudio()) {
      failPlayback('听力音频暂时不可用，请稍后重试。')
    }
    return
  }

  try {
    playbackScript.value = await getListeningPlaybackScript(store.section.id)
  } catch (error) {
    playbackError.value = error instanceof Error ? error.message : '听力播放脚本暂时不可用。'
    return
  }
  if (!playbackScript.value.trim()) {
    playbackError.value = '听力播放脚本暂时不可用。'
    return
  }
  store.startPlaying()

  playInterval = setInterval(() => {
    store.tick()
  }, 1000)

  const synth = getSpeechSynthesis()
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    failPlayback('当前浏览器没有可用的英文朗读引擎，请换 Chrome/Edge 或检查系统语音设置。')
    return
  }

  stopSpeech()
  await waitForEnglishVoices(synth)
  refreshPlaybackVoiceStatus()
  utterances = createProfessionalListeningUtterances(playbackScript.value, synth)
  if (!utterances.length) {
    failPlayback('当前浏览器没有可用的英文朗读引擎，请换 Chrome/Edge 或检查系统语音设置。')
    return
  }
  speechCanceling = false
  speechPlaybackHasStarted = false
  speakSegment(0)
  startupTimeout = setTimeout(() => {
    if (store.isPlaying && !speechPlaybackHasStarted) {
      failPlayback('浏览器没有真正开始发声。请确认系统音量、浏览器权限和英文语音包后重新播放。')
    }
  }, 3500)
  finishTimeout = setTimeout(() => {
    if (store.isPlaying) {
      failPlayback('朗读没有完整结束，请检查浏览器语音状态后重新播放本 Part。')
    }
  }, (playbackDuration.value + 8) * 1000)
}

function shouldUseLicensedAudio() {
  return Boolean(store.section.audioUrl) && hasAudioElementSupport()
}

function hasAudioElementSupport() {
  return typeof Audio !== 'undefined'
}

function speakSegment(index: number) {
  if (!store.isPlaying) return

  const synth = getSpeechSynthesis()
  const utterance = utterances[index]
  if (!synth || !utterance) {
    completePlayback()
    return
  }

  utterance.onstart = () => {
    speechPlaybackHasStarted = true
    clearStartupTimer()
  }
  utterance.onend = () => {
    if (speechCanceling) return
    pauseTimeout = setTimeout(() => speakSegment(index + 1), 220)
  }
  utterance.onerror = () => {
    if (!speechCanceling) failPlayback('朗读被浏览器中断。请重新播放本 Part。')
  }
  synth.resume?.()
  synth.speak(utterance)
}

function refreshPlaybackVoiceStatus() {
  const synth = getSpeechSynthesis()
  if (!synth) return
  const status = describeProfessionalEnglishVoiceStatus(synth.getVoices())
  playbackVoiceStatus.value = status.description
  playbackVoiceQuality.value = status.quality
}

function clearStartupTimer() {
  if (startupTimeout) {
    clearTimeout(startupTimeout)
    startupTimeout = null
  }
}

function startLicensedAudio() {
  if (!store.section.audioUrl) return false
  stopAudio()
  audioElement = new Audio(store.section.audioUrl)
  audioElement.playbackRate = LISTENING_AUDIO_PLAYBACK_RATE
  playbackVoiceStatus.value = `神经语音 MP3：${LISTENING_AUDIO_PLAYBACK_RATE.toFixed(2)}x 慢速`
  playbackVoiceQuality.value = 'professional'
  audioElement.addEventListener('loadedmetadata', () => {
    audioDuration.value = Number.isFinite(audioElement?.duration) ? audioElement?.duration ?? 0 : 0
    scheduleLicensedAudioTimeout(audioDuration.value || playbackDuration.value)
  }, { once: true })
  audioElement.addEventListener('timeupdate', () => {
    store.setPlaybackTime(audioElement?.currentTime ?? 0)
  })
  audioElement.addEventListener('ended', completePlayback, { once: true })
  audioElement.addEventListener('error', () => failPlayback('听力音频加载失败，请检查网络后重新播放。'), { once: true })
  void audioElement.play().catch(() => failPlayback('听力音频无法播放，请检查浏览器权限后重试。'))
  scheduleLicensedAudioTimeout(Math.max(180, playbackDuration.value))
  return true
}

function scheduleLicensedAudioTimeout(totalSeconds: number) {
  if (finishTimeout) clearTimeout(finishTimeout)
  finishTimeout = setTimeout(
    () => failPlayback('听力音频播放超时，请重新进入本 Part。'),
    Math.max(60, Math.ceil(totalSeconds) + 10) * 1000,
  )
}

function handlePause() {
  if (!store.isPlaying || store.hasPlayed) return
  clearPlaybackTimers()
  if (audioElement) {
    audioElement.pause()
    store.pausePlaying()
    return
  }

  getSpeechSynthesis()?.pause?.()
  store.pausePlaying()
}

function resumeAudioPlayback() {
  if (!audioElement || store.hasPlayed) return
  playbackError.value = ''
  store.resumePlaying()
  void audioElement.play().catch(() => failPlayback('听力音频无法继续播放，请检查浏览器权限后重试。'))
  const remainingSeconds = Math.max(8, Math.ceil((audioDuration.value || playbackDuration.value) - store.playbackTime))
  scheduleLicensedAudioTimeout(remainingSeconds)
}

function resumeSpeechPlayback() {
  const synth = getSpeechSynthesis()
  if (!synth || store.hasPlayed) return
  playbackError.value = ''
  store.resumePlaying()
  synth.resume?.()
  playInterval = setInterval(() => {
    store.tick()
  }, 1000)
  const remainingSeconds = Math.max(8, playbackDuration.value - store.playbackTime + 8)
  finishTimeout = setTimeout(() => {
    if (store.isPlaying) {
      failPlayback('朗读没有完整结束，请检查浏览器语音状态后重新播放本 Part。')
    }
  }, remainingSeconds * 1000)
}

function handleSeek(deltaSeconds: number) {
  if (!audioElement || store.hasPlayed) return
  const totalSeconds = Number.isFinite(audioElement.duration) && audioElement.duration > 0
    ? audioElement.duration
    : playbackDuration.value
  const nextTime = Math.max(0, Math.min(totalSeconds, audioElement.currentTime + deltaSeconds))
  audioElement.currentTime = nextTime
  store.setPlaybackTime(nextTime)
}

function handleFinish() {
  completePlayback()
}

async function handleSubmitAnswers() {
  handleFinish()
  if (store.sessionMode === 'mock') {
    listeningReviewQuestions.value = []
    store.submitAnswers()
    return
  }
  try {
    const result = await evaluateListeningAnswers(store.section.id, store.section.questions, { includeReview: true })
    listeningReviewQuestions.value = result.reviewQuestions
    store.submitAnswers(result.correct)
  } catch (error) {
    playbackError.value = error instanceof Error ? error.message : '听力答案评分暂时不可用。'
  }
}

function scrollToQuestion(id: number | string) {
  const [sectionIndex, questionId] = String(id).includes(':')
    ? String(id).split(':')
    : [String(store.sessionIndex), String(id)]
  if (Number(sectionIndex) !== store.sessionIndex) return
  document.getElementById(`listening-q-${questionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

async function completeMockModule() {
  if (!store.completeCurrentMockSection()) return
  if (!store.allMockSectionsComplete) return
  if (mockExam.completeCurrentModule('L')) {
    await router.push('/mock-tests')
  }
}

function advanceMockSection() {
  store.advanceMockSection()
}

function readSessionAnswer(sectionIndex: number, questionId: number) {
  if (sectionIndex === store.sessionIndex) {
    return store.section.questions.find(question => question.id === questionId)?.userAnswer ?? ''
  }
  return store.completedSections[sectionIndex]?.answers[questionId] ?? ''
}

function handleReset() {
  handleFinish()
  store.resetSession()
}

onMounted(() => {
  mockExam.restoreMock()
  preloadEnglishVoices()
  refreshPlaybackVoiceStatus()
})

onUnmounted(() => {
  stopSpeech()
  stopAudio()
  clearPlaybackTimers()
})

watch(() => store.section.id, () => {
  audioDuration.value = 0
  playbackScript.value = ''
  listeningReviewQuestions.value = []
})

watch(
  () => ({
    phase: store.phase,
    hasPlayed: store.hasPlayed,
    notes: store.notes,
    timeRemaining: store.timeRemaining,
    playbackTime: store.playbackTime,
    answers: store.section.questions.map(question => question.userAnswer),
    completedSections: store.completedSections,
    sessionIndex: store.sessionIndex,
  }),
  () => {
    if (isRunningListeningMock.value) mockExam.persistCurrentState()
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
  width: min(680px, 100%);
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
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
}

.part-grid label {
  display: grid;
  gap: 0.35rem;
  min-height: 110px;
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

.playback-error {
  color: var(--danger);
  font-size: 0.875rem;
}

.playback-status {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.playback-status.warning {
  color: var(--warning);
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

.part-nav {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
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

.review-actions {
  display: flex;
  gap: 0.75rem;
}

@media (max-width: 768px) {
  .skill-status { text-align: left; }
  .part-grid,
  .mode-tabs {
    grid-template-columns: 1fr;
  }
}
</style>
