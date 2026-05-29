<template>
  <div class="page-shell speaking-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">口语训练</p>
        <h1 class="page-title">{{ store.currentCue.topic }}</h1>
        <p class="page-subtitle">
          准备、录音、转写和评分集中在一屏内，方便连续完成一次完整练习。
        </p>
      </div>
      <div class="header-tools">
        <div class="skill-status">
          <span>{{ store.sessionLabel }}</span>
          <strong>Part {{ store.currentPart }}</strong>
        </div>
        <button v-if="!isSpeakingMockSession" class="btn btn-secondary" @click="openModeDialog">选择模式</button>
        <button v-if="!isSpeakingMockSession" class="btn btn-secondary" @click="handleNextCue">下一题</button>
      </div>
    </header>

    <section v-if="showModeDialog" class="mode-backdrop" role="dialog" aria-modal="true" aria-label="选择口语练习模式">
      <div class="card mode-dialog">
        <div class="mode-header">
          <div>
            <span class="status-pill primary">Speaking setup</span>
            <h2>选择口语模式</h2>
          </div>
          <button class="btn btn-secondary" type="button" @click="showModeDialog = false">关闭</button>
        </div>

        <div class="mode-tabs">
          <button type="button" :class="{ active: modeDraft === 'practice' }" @click="selectMode('practice')">实践模式</button>
          <button type="button" :class="{ active: modeDraft === 'mock' }" @click="selectMode('mock')">模拟考试模式</button>
        </div>

        <div class="part-grid">
          <label v-for="part in speakingParts" :key="part" :class="{ locked: modeDraft === 'mock' }">
            <input
              type="checkbox"
              :checked="modeDraft === 'mock' || partDraft.includes(part)"
              :disabled="modeDraft === 'mock'"
              @change="togglePart(part)"
            />
            <span>Part {{ part }}</span>
            <small>{{ part === 1 ? '短问短答' : part === 2 ? '1 分钟准备 + 长回答' : '抽象追问' }}</small>
          </label>
        </div>

        <div class="mode-actions">
          <button class="btn" type="button" :disabled="modeDraft === 'practice' && partDraft.length === 0" @click="startConfiguredSession">
            开始口语
          </button>
        </div>
      </div>
    </section>

    <section v-if="isSpeakingMockSession && !speakingMockReady" class="card speaking-preflight">
      <div>
        <span class="status-pill primary">General Instructions</span>
        <h2>å£è¯­æ¨¡è€ƒå°†æŒ‰ Part 1 â†’ Part 2 â†’ Part 3 è¿žç»­å®Œæˆã€‚</h2>
        <p>è¯·å…ˆç¡®è®¤æµè§ˆå™¨å·²æŽˆæƒéº¦å…‹é£Žï¼Œå½•éŸ³ä¸­ä¸è¦åˆ·æ–°é¡µé¢ã€‚Part 2 ä¼šå…ˆç»™ 1 åˆ†é’Ÿå‡†å¤‡ï¼Œç„¶åŽè‡ªåŠ¨å¼€å§‹é•¿å›žç­”ã€‚</p>
      </div>
      <div class="preflight-actions">
        <button class="btn btn-secondary" type="button" :disabled="microphoneTestStatus === 'testing'" @click="testMicrophone">
          {{ microphoneTestStatus === 'testing' ? 'æµ‹è¯•ä¸­...' : 'æµ‹è¯•éº¦å…‹é£Ž' }}
        </button>
        <button class="btn" type="button" @click="speakingMockReady = true">å¼€å§‹ Part 1</button>
      </div>
      <p v-if="microphoneTestMessage" class="preflight-status" :class="{ error: microphoneTestStatus === 'failed' }">{{ microphoneTestMessage }}</p>
    </section>

    <section v-else class="practice-layout">
      <main class="practice-main">
        <SpeakingPromptCard
          :currentPart="store.currentPart"
          :cue="store.currentCue"
          :isPreparing="store.isPreparing"
          :prepTime="store.prepTimeRemaining"
          :formattedPrep="store.formattedPrepTime"
          :isRecording="store.isRecording"
          :formattedRecord="store.formattedRecordTime"
          :targetTime="store.targetTime"
          @switchPart="handleSwitchPart"
        />
        <SpeakingRecorder
          :isRecording="store.isRecording"
          :isPreparing="store.isPreparing"
          :hasRecorded="store.hasRecorded"
          :isScoring="store.isScoring"
          :error="store.scoringError"
          :formattedTime="store.formattedRecordTime"
          :currentPart="store.currentPart"
          @startPrep="handleStartPrep"
          @stop="handleStop"
          @retake="handleRetake"
        />
        <div v-if="isRunningSpeakingMock" class="mock-actions card">
          <button
            v-if="canAdvanceMockPart"
            class="btn btn-secondary"
            type="button"
            @click="advanceMockPart"
          >
            完成 Part {{ store.currentPart }}，进入下一 Part
          </button>
          <button
            v-if="canCompleteMockModule"
            class="btn"
            type="button"
            @click="completeMockModule"
          >
            完成口语，返回模考
          </button>
          <p v-if="!hasCompletedCurrentMockPart">完成当前 Part 的有效录音后再进入下一项；AI 评分可作为后处理证据。</p>
        </div>
        <TranscriptPanel
          :transcript="store.transcript"
          :wpm="store.analysis?.wordsPerMinute ?? 0"
          :fillerCount="store.analysis?.fillerWords.reduce((sum, item) => sum + item.count, 0) ?? 0"
        />
      </main>

      <aside class="right-rail">
        <div class="card session-card">
          <h2>Part 导航</h2>
          <div class="part-nav">
            <span
              v-for="(cue, index) in store.sessionCues"
              :key="cue.id"
              :class="{ active: index === store.sessionIndex, done: index < store.sessionIndex }"
            >
              P{{ cue.part }}
            </span>
          </div>
          <p>{{ store.sessionMode === 'mock' ? '按 Part 1 → Part 2 → Part 3 连续完成。' : '实践模式可单独练一个或多个 Part。' }}</p>
        </div>
        <SpeakingAnalysisPanel
          :analysis="store.analysis"
          :rubric="store.rubricResult"
          :isScoring="store.isScoring"
          :scoringStage="speakingScoringStage"
          :elapsedSeconds="scoringElapsedSeconds"
          :error="store.scoringError"
          @retake="handleRetake"
        />
        <RecordingHistory :history="store.recordingHistory" />
        <div class="card helper-card">
          <h2>下一步建议</h2>
          <p>评分后先看流利度和停顿，再决定是否重录同一题。目标不是背答案，而是让结构更稳定。</p>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSpeakingStore, type SpeakingPart, type SpeakingSessionMode } from '@/stores/speaking'
import { useMockExamStore } from '@/stores/mockExam'
import SpeakingPromptCard from '@/components/speaking/SpeakingPromptCard.vue'
import SpeakingRecorder from '@/components/speaking/SpeakingRecorder.vue'
import TranscriptPanel from '@/components/speaking/TranscriptPanel.vue'
import SpeakingAnalysisPanel from '@/components/speaking/SpeakingAnalysisPanel.vue'
import RecordingHistory from '@/components/speaking/RecordingHistory.vue'
import { getSpeakingScoringStage } from '@/services/aiProgress'
import { getMicrophoneErrorMessage } from '@/services/microphoneErrors'
import { debugWarn } from '@/services/debugLog'
import { createMediaRecorder } from '@/services/mediaRecorder'

const store = useSpeakingStore()
const mockExam = useMockExamStore()
const router = useRouter()
const speakingParts: SpeakingPart[] = [1, 2, 3]
const showModeDialog = ref(false)
const modeDraft = ref<SpeakingSessionMode>(store.sessionMode)
const partDraft = ref<SpeakingPart[]>([...store.selectedParts])

let prepInterval: ReturnType<typeof setInterval> | null = null
let recordInterval: ReturnType<typeof setInterval> | null = null
let scoringInterval: ReturnType<typeof setInterval> | null = null
let mediaRecorder: MediaRecorder | null = null
let mediaStream: MediaStream | null = null
let audioChunks: Blob[] = []

const scoringElapsedSeconds = ref(0)
const isStoppingRecorder = ref(false)
const speakingMockReady = ref(false)
const microphoneTestStatus = ref<'idle' | 'testing' | 'ready' | 'failed'>('idle')
const microphoneTestMessage = ref('')
const speakingScoringStage = computed(() => getSpeakingScoringStage(scoringElapsedSeconds.value))
const isSpeakingMockSession = computed(() => store.sessionMode === 'mock')
const isRunningSpeakingMock = computed(() =>
  isSpeakingMockSession.value &&
  mockExam.status === 'running' &&
  mockExam.currentModule?.key === 'S'
)
const hasCompletedCurrentMockPart = computed(() => Boolean(store.completedParts[store.currentPart]))
const canAdvanceMockPart = computed(() =>
  isRunningSpeakingMock.value &&
  hasCompletedCurrentMockPart.value &&
  store.sessionIndex < store.sessionCues.length - 1
)
const canCompleteMockModule = computed(() =>
  isRunningSpeakingMock.value &&
  hasCompletedCurrentMockPart.value &&
  store.sessionIndex === store.sessionCues.length - 1
)
const canStartSpeakingMock = computed(() => microphoneTestStatus.value === 'ready')

function openModeDialog() {
  modeDraft.value = store.sessionMode
  partDraft.value = [...store.selectedParts]
  showModeDialog.value = true
}

function selectMode(mode: SpeakingSessionMode) {
  modeDraft.value = mode
  if (mode === 'mock') {
    partDraft.value = [1, 2, 3]
  } else if (partDraft.value.length === 0) {
    partDraft.value = [2]
  }
}

function togglePart(part: SpeakingPart) {
  if (modeDraft.value === 'mock') return
  partDraft.value = partDraft.value.includes(part)
    ? partDraft.value.filter(item => item !== part)
    : [...partDraft.value, part].sort((a, b) => a - b)
}

function startConfiguredSession() {
  clearIntervals()
  disposeMediaStream()
  store.configureSession(modeDraft.value, modeDraft.value === 'mock' ? speakingParts : partDraft.value)
  speakingMockReady.value = modeDraft.value !== 'mock'
  microphoneTestStatus.value = 'idle'
  microphoneTestMessage.value = ''
  showModeDialog.value = false
}

function clearPrepInterval() {
  if (!prepInterval) return
  clearInterval(prepInterval)
  prepInterval = null
}

function clearRecordInterval() {
  if (!recordInterval) return
  clearInterval(recordInterval)
  recordInterval = null
}

function clearScoringInterval() {
  if (!scoringInterval) return
  clearInterval(scoringInterval)
  scoringInterval = null
}

function clearIntervals() {
  clearPrepInterval()
  clearRecordInterval()
  clearScoringInterval()
}

function startRecordingInterval() {
  if (recordInterval) return
  recordInterval = setInterval(() => {
    store.tickRecording()
    if (store.recordTimeElapsed >= store.targetTime) void handleStop()
  }, 1000)
}

function handleSwitchPart(part: SpeakingPart) {
  clearIntervals()
  disposeMediaStream()
  if (isRunningSpeakingMock.value) return
  store.switchPart(part)
}

async function handleStartPrep() {
  if (store.isPreparing || store.isRecording) return
  clearIntervals()
  store.setScoringError(null)
  try {
    await ensureMicrophoneStream()
  } catch (error) {
    const message = getMicrophoneErrorMessage(error)
    debugWarn('[speaking-recorder] microphone:error', { message, error })
    store.setScoringError(message)
    disposeMediaStream()
    return
  }

  if (store.currentPart === 2) {
    store.startPrep()
    prepInterval = setInterval(() => {
      store.tickPrep()
      if (!store.isPreparing) {
        clearPrepInterval()
        if (store.isRecording) {
          startMediaRecorder()
          startRecordingInterval()
        }
      }
    }, 1000)
  } else {
    store.startRecording()
    startMediaRecorder()
    startRecordingInterval()
  }
}

async function testMicrophone() {
  microphoneTestStatus.value = 'testing'
  microphoneTestMessage.value = ''
  try {
    await ensureMicrophoneStream()
    microphoneTestStatus.value = 'ready'
    microphoneTestMessage.value = 'éº¦å…‹é£Žå·²å°±ç»ªï¼Œå¯ä»¥å¼€å§‹å£è¯­æ¨¡è€ƒã€‚'
  } catch (error) {
    const message = getMicrophoneErrorMessage(error)
    microphoneTestStatus.value = 'failed'
    microphoneTestMessage.value = message
    debugWarn('[speaking-preflight] microphone:error', { message, error })
  } finally {
    disposeMediaStream()
  }
}

async function handleStop() {
  if (isStoppingRecorder.value) return
  if (!store.isRecording && !mediaRecorder) return
  isStoppingRecorder.value = true
  clearRecordInterval()
  const blob = await stopMediaRecorder()
  store.stopRecording()
  scoringElapsedSeconds.value = 0
  scoringInterval = setInterval(() => { scoringElapsedSeconds.value += 1 }, 1000)
  try {
    await store.scoreRecording(blob)
  } finally {
    clearScoringInterval()
    disposeMediaStream()
    isStoppingRecorder.value = false
  }
}

function handleRetake() {
  clearIntervals()
  disposeMediaStream()
  isStoppingRecorder.value = false
  store.retake()
}

function handleNextCue() {
  clearIntervals()
  disposeMediaStream()
  store.nextCue()
}

function advanceMockPart() {
  clearIntervals()
  disposeMediaStream()
  store.nextCue()
}

async function completeMockModule() {
  clearIntervals()
  disposeMediaStream()
  if (!store.allMockPartsComplete) return
  if (mockExam.completeCurrentModule('S')) {
    await router.push('/mock-tests')
  }
}

onUnmounted(() => {
  clearIntervals()
  disposeMediaStream()
})

onMounted(() => {
  mockExam.restoreMock()
  speakingMockReady.value = !isSpeakingMockSession.value || store.completedPartCount > 0 || store.hasRecorded
})

watch(
  () => ({
    sessionIndex: store.sessionIndex,
    completedParts: store.completedParts,
    recordTimeElapsed: store.recordTimeElapsed,
    hasRecorded: store.hasRecorded,
    transcript: store.transcript,
    analysis: store.analysis,
    rubricResult: store.rubricResult,
  }),
  () => {
    if (isRunningSpeakingMock.value) mockExam.persistCurrentState()
  },
  { deep: true },
)

watch(speakingMockReady, (ready) => {
  if (!ready || !isSpeakingMockSession.value || store.completedPartCount > 0 || store.hasRecorded) return
  if (canStartSpeakingMock.value) return
  speakingMockReady.value = false
  microphoneTestMessage.value = '请先通过麦克风测试，再开始 Part 1。'
})

async function ensureMicrophoneStream() {
  if (mediaStream) return
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('getUserMedia is not available')
  mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
}

function startMediaRecorder() {
  if (!mediaStream) return
  audioChunks = []
  mediaRecorder = createMediaRecorder(mediaStream)
  mediaRecorder.addEventListener('dataavailable', (event) => {
    if (event.data.size > 0) audioChunks.push(event.data)
  })
  mediaRecorder.start()
}

function stopMediaRecorder() {
  return new Promise<Blob>((resolve) => {
    const recorder = mediaRecorder
    if (!recorder) {
      resolve(new Blob())
      return
    }
    recorder.addEventListener('stop', () => {
      const blob = new Blob(audioChunks, { type: recorder.mimeType || 'audio/webm' })
      mediaRecorder = null
      audioChunks = []
      resolve(blob)
    }, { once: true })
    if (recorder.state === 'inactive') {
      mediaRecorder = null
      audioChunks = []
      resolve(new Blob())
      return
    }
    recorder.stop()
  })
}

function disposeMediaStream() {
  mediaStream?.getTracks().forEach((track) => track.stop())
  mediaStream = null
}
</script>

<style scoped>
.practice-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.header-tools {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.speaking-preflight {
  display: grid;
  gap: 1rem;
  max-width: 860px;
}

.speaking-preflight h2 {
  margin-top: 0.75rem;
  font-size: 1.25rem;
}

.speaking-preflight p {
  margin-top: 0.65rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.preflight-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.preflight-status {
  margin-top: 0;
  color: var(--success) !important;
}

.preflight-status.error {
  color: var(--danger) !important;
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
.session-card p {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.mode-actions {
  display: flex;
  justify-content: flex-end;
}

.session-card {
  display: grid;
  gap: 0.65rem;
}

.session-card h2 {
  font-size: 1rem;
}

.part-nav {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.45rem;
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

.helper-card h2 {
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.helper-card p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.mock-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 1rem;
}

.mock-actions p {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

@media (max-width: 768px) {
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
}
</style>
