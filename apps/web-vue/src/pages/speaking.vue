<template>
  <div class="speaking-page">
    <section class="speaking-hero card">
      <div>
        <span class="hero-label">口语训练</span>
        <h1>{{ store.currentCue.topic }}</h1>
        <p>准备、录音、转写和评分放在一屏内，方便她连续完成一次完整练习。</p>
      </div>
      <button class="btn" @click="store.nextCue()">下一题</button>
    </section>

    <div class="speaking-layout">
      <div class="speaking-main">
        <SpeakingPromptCard :currentPart="store.currentPart" :cue="store.currentCue" :isPreparing="store.isPreparing" :prepTime="store.prepTimeRemaining" :formattedPrep="store.formattedPrepTime" :isRecording="store.isRecording" :formattedRecord="store.formattedRecordTime" :targetTime="store.targetTime" @switchPart="handleSwitchPart" />
        <SpeakingRecorder :isRecording="store.isRecording" :isPreparing="store.isPreparing" :hasRecorded="store.hasRecorded" :isScoring="store.isScoring" :error="store.scoringError" :formattedTime="store.formattedRecordTime" :currentPart="store.currentPart" @startPrep="handleStartPrep" @stop="handleStop" @retake="handleRetake" />
        <TranscriptPanel :transcript="store.transcript" :wpm="store.analysis?.wordsPerMinute ?? 0" :fillerCount="store.analysis?.fillerWords.reduce((sum, item) => sum + item.count, 0) ?? 0" />
      </div>

      <aside class="speaking-side">
        <SpeakingAnalysisPanel :analysis="store.analysis" :rubric="store.rubricResult" :isScoring="store.isScoring" :scoringStage="speakingScoringStage" :elapsedSeconds="scoringElapsedSeconds" :error="store.scoringError" @retake="handleRetake" />
        <RecordingHistory :history="store.recordingHistory" />
      </aside>
    </div>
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

const store = useSpeakingStore()
let prepInterval: ReturnType<typeof setInterval> | null = null
let recordInterval: ReturnType<typeof setInterval> | null = null
let scoringInterval: ReturnType<typeof setInterval> | null = null
let mediaRecorder: MediaRecorder | null = null
let mediaStream: MediaStream | null = null
let audioChunks: Blob[] = []
const scoringElapsedSeconds = ref(0)
const speakingScoringStage = computed(() => getSpeakingScoringStage(scoringElapsedSeconds.value))
function clearPrepInterval() { if (!prepInterval) return; clearInterval(prepInterval); prepInterval = null }
function clearRecordInterval() { if (!recordInterval) return; clearInterval(recordInterval); recordInterval = null }
function clearScoringInterval() { if (!scoringInterval) return; clearInterval(scoringInterval); scoringInterval = null }
function clearIntervals() { clearPrepInterval(); clearRecordInterval(); clearScoringInterval() }
function startRecordingInterval() { if (recordInterval) return; recordInterval = setInterval(() => { store.tickRecording(); if (store.recordTimeElapsed >= store.targetTime) void handleStop() }, 1000) }
function handleSwitchPart(part: 1 | 2 | 3) { clearIntervals(); disposeMediaStream(); store.switchPart(part) }
async function handleStartPrep() {
  if (store.isPreparing || store.isRecording) return
  clearIntervals()
  store.setScoringError(null)
  try { await ensureMicrophoneStream() } catch (error) {
    const message = getMicrophoneErrorMessage(error)
    console.warn('[speaking-recorder] microphone:error', { message, error })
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
        if (store.isRecording) { startMediaRecorder(); startRecordingInterval() }
      }
    }, 1000)
  } else {
    store.startRecording()
    startMediaRecorder()
    startRecordingInterval()
  }
}
async function handleStop() {
  if (!store.isRecording && !mediaRecorder) return
  clearRecordInterval()
  const blob = await stopMediaRecorder()
  store.stopRecording()
  scoringElapsedSeconds.value = 0
  scoringInterval = setInterval(() => { scoringElapsedSeconds.value += 1 }, 1000)
  try { await store.scoreRecording(blob) } finally { clearScoringInterval(); disposeMediaStream() }
}
function handleRetake() { clearIntervals(); disposeMediaStream(); store.retake() }
onUnmounted(() => { clearIntervals(); disposeMediaStream() })
async function ensureMicrophoneStream() {
  if (mediaStream) return
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('getUserMedia is not available')
  mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
}
function startMediaRecorder() {
  if (!mediaStream) return
  audioChunks = []
  mediaRecorder = new MediaRecorder(mediaStream)
  mediaRecorder.addEventListener('dataavailable', (event) => { if (event.data.size > 0) audioChunks.push(event.data) })
  mediaRecorder.start()
}
function stopMediaRecorder() {
  return new Promise<Blob>((resolve) => {
    const recorder = mediaRecorder
    if (!recorder) { resolve(new Blob()); return }
    recorder.addEventListener('stop', () => {
      const blob = new Blob(audioChunks, { type: recorder.mimeType || 'audio/webm' })
      mediaRecorder = null
      audioChunks = []
      resolve(blob)
    }, { once: true })
    recorder.stop()
  })
}
function disposeMediaStream() { mediaStream?.getTracks().forEach((track) => track.stop()); mediaStream = null }
</script>

<style scoped>
.speaking-page { display: flex; flex-direction: column; gap: 1rem; }
.speaking-hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; background: radial-gradient(circle at top right, rgba(91, 240, 180, 0.16), transparent 28%), var(--color-surface); }
.hero-label { display: inline-block; margin-bottom: 0.25rem; color: var(--color-speaking); font-size: 0.75rem; font-weight: 600; }
.speaking-hero h1 { font-size: 1.375rem; }
.speaking-hero p { color: var(--color-text-secondary); }
.speaking-layout { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.75fr); gap: 1rem; align-items: start; }
.speaking-main, .speaking-side { display: flex; flex-direction: column; gap: 1rem; }
@media (max-width: 1024px) { .speaking-layout { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .speaking-hero { align-items: flex-start; flex-direction: column; } }
</style>
