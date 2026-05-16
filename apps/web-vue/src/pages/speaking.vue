<template>
  <div class="speaking-page">
    <div class="speaking-main">
      <!-- Prompt & Cue Card -->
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

      <!-- Recorder -->
      <SpeakingRecorder
        :isRecording="store.isRecording"
        :hasRecorded="store.hasRecorded"
        :formattedTime="store.formattedRecordTime"
        :currentPart="store.currentPart"
        @startPrep="handleStartPrep"
        @stop="handleStop"
        @retake="handleRetake"
      />

      <!-- Transcript -->
      <TranscriptPanel
        :transcript="store.transcript"
        :wpm="store.analysis?.wordsPerMinute ?? 0"
        :fillerCount="store.analysis?.fillerWords.reduce((s, f) => s + f.count, 0) ?? 0"
      />

      <!-- Analysis -->
      <SpeakingAnalysisPanel
        :analysis="store.analysis"
        @retake="handleRetake"
      />

      <!-- History -->
      <RecordingHistory :history="store.recordingHistory" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted } from 'vue'
import { useSpeakingStore } from '@/stores/speaking'
import SpeakingPromptCard from '@/components/speaking/SpeakingPromptCard.vue'
import SpeakingRecorder from '@/components/speaking/SpeakingRecorder.vue'
import TranscriptPanel from '@/components/speaking/TranscriptPanel.vue'
import SpeakingAnalysisPanel from '@/components/speaking/SpeakingAnalysisPanel.vue'
import RecordingHistory from '@/components/speaking/RecordingHistory.vue'

const store = useSpeakingStore()

let prepInterval: ReturnType<typeof setInterval> | null = null
let recordInterval: ReturnType<typeof setInterval> | null = null

function handleSwitchPart(part: 1 | 2 | 3) {
  store.switchPart(part)
}

function handleStartPrep() {
  if (store.currentPart === 2) {
    store.startPrep()
    prepInterval = setInterval(() => {
      store.tickPrep()
      // When prep ends and recording auto-starts, switch to recording interval
      if (!store.isPreparing && store.isRecording && !recordInterval) {
        recordInterval = setInterval(() => store.tickRecording(), 1000)
      }
    }, 1000)
  } else {
    store.startRecording()
    recordInterval = setInterval(() => store.tickRecording(), 1000)
  }
}

function handleStop() {
  if (recordInterval) clearInterval(recordInterval)
  store.stopRecording()
}

function handleRetake() {
  if (prepInterval) clearInterval(prepInterval)
  if (recordInterval) clearInterval(recordInterval)
  store.retake()
}

onUnmounted(() => {
  if (prepInterval) clearInterval(prepInterval)
  if (recordInterval) clearInterval(recordInterval)
})
</script>

<style scoped>
.speaking-page {
  max-width: 900px;
}

.speaking-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
