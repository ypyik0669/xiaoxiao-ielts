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
      <button class="btn btn-secondary" @click="store.nextCue()">下一题</button>
    </header>

    <section class="practice-layout">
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
        <TranscriptPanel
          :transcript="store.transcript"
          :wpm="store.analysis?.wordsPerMinute ?? 0"
          :fillerCount="store.analysis?.fillerWords.reduce((sum, item) => sum + item.count, 0) ?? 0"
        />
      </main>

      <aside class="right-rail">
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
import { computed, onUnmounted, ref } from 'vue'
import { useSpeakingStore } from '@/stores/speaking'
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

let prepInterval: ReturnType<typeof setInterval> | null = null
let recordInterval: ReturnType<typeof setInterval> | null = null
let scoringInterval: ReturnType<typeof setInterval> | null = null
let mediaRecorder: MediaRecorder | null = null
let mediaStream: MediaStream | null = null
let audioChunks: Blob[] = []

const scoringElapsedSeconds = ref(0)
const isStoppingRecorder = ref(false)
const speakingScoringStage = computed(() => getSpeakingScoringStage(scoringElapsedSeconds.value))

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

function handleSwitchPart(part: 1 | 2 | 3) {
  clearIntervals()
  disposeMediaStream()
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

onUnmounted(() => {
  clearIntervals()
  disposeMediaStream()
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

.helper-card h2 {
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.helper-card p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}
</style>
