import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SpeakingAnalysis, SpeakingRubricResult } from '@/types'
import { XP_RULES } from '@/types'
import { scoreSpeakingWithAI } from '@/services/speakingScoring'
import { speakingCueSets } from '@/services/contentLibrary'
import { logStudySession, saveSpeakingAttempt } from '@/services/dataService'
import { useAuthStore } from '@/stores/supabase-auth'
import { todayIso } from '@/services/privateStudyPlan'
import { debugWarn } from '@/services/debugLog'

const MIN_SCORABLE_RECORDING_SEC = 1
const SHORT_RECORDING_MESSAGE = '录音太短，请至少录满 1 秒后再评分。'

export interface CueCard {
  id: string
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
  followUps?: string[]
  prepTimeSec: number
  targetTimeSec: number
}

export const useSpeakingStore = defineStore('speaking', () => {
  const cues = ref<CueCard[]>(speakingCueSets)
  const currentPart = ref<1 | 2 | 3>(2)
  const currentCue = ref<CueCard>(getInitialCue())

  // Recording state
  const isPreparing = ref(false)
  const prepTimeRemaining = ref(0)
  const isRecording = ref(false)
  const recordTimeElapsed = ref(0)
  const hasRecorded = ref(false)
  const recordingBlob = ref<Blob | null>(null)

  // Analysis state
  const transcript = ref('')
  const analysis = ref<SpeakingAnalysis | null>(null)
  const rubricResult = ref<SpeakingRubricResult | null>(null)
  const isScoring = ref(false)
  const scoringError = ref<string | null>(null)

  // History
  const recordingHistory = ref<{
    id: string
    date: string
    part: number
    topic: string
    durationSec: number
    fillerCount: number
    transcript: string
  }[]>([])

  // Computed
  const formattedPrepTime = computed(() => {
    const s = prepTimeRemaining.value
    return `00:${String(s).padStart(2, '0')}`
  })

  const formattedRecordTime = computed(() => {
    const m = Math.floor(recordTimeElapsed.value / 60)
    const s = recordTimeElapsed.value % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  const targetTime = computed(() => currentCue.value.targetTimeSec)

  function switchPart(part: 1 | 2 | 3) {
    currentPart.value = part
    currentCue.value = cues.value.find(c => c.part === part) || cues.value[0]
    resetSession()
  }

  function nextCue() {
    const pool = cues.value.filter(cue => cue.part === currentPart.value)
    const currentIndex = pool.findIndex(cue => cue.id === currentCue.value.id)
    currentCue.value = pool[(currentIndex + 1 + pool.length) % pool.length]
    resetSession()
  }

  function startPrep() {
    if (isPreparing.value || isRecording.value) return
    isPreparing.value = true
    prepTimeRemaining.value = currentCue.value.prepTimeSec
  }

  function tickPrep() {
    if (!isPreparing.value) return
    if (prepTimeRemaining.value > 0) {
      prepTimeRemaining.value -= 1
    }
    if (prepTimeRemaining.value <= 0) {
      isPreparing.value = false
      startRecording()
    }
  }

  function startRecording() {
    if (isRecording.value) return
    isPreparing.value = false
    isRecording.value = true
    recordTimeElapsed.value = 0
  }

  function tickRecording() {
    if (!isRecording.value) return
    recordTimeElapsed.value += 1
    if (recordTimeElapsed.value >= currentCue.value.targetTimeSec) {
      recordTimeElapsed.value = currentCue.value.targetTimeSec
    }
  }

  function stopRecording() {
    isRecording.value = false
    hasRecorded.value = true
  }

  function setRecordingBlob(blob: Blob) {
    recordingBlob.value = blob
  }

  function setScoringError(message: string | null) {
    scoringError.value = message
  }

  async function scoreRecording(blob: Blob) {
    const durationSec = recordTimeElapsed.value
    recordingBlob.value = blob
    if (blob.size <= 0 || durationSec < MIN_SCORABLE_RECORDING_SEC) {
      scoringError.value = SHORT_RECORDING_MESSAGE
      isScoring.value = false
      return
    }
    isScoring.value = true
    scoringError.value = null

    try {
      const result = await scoreSpeakingWithAI({
        blob,
        durationSec,
        part: currentPart.value,
        topic: currentCue.value.topic,
        prompts: currentCue.value.prompts,
      })
      transcript.value = result.transcript
      rubricResult.value = result
      analysis.value = toSpeakingAnalysis(result, durationSec)
      await persistSpeakingAttempt(result, durationSec)
      await recordStudySession(durationSec)
      recordingHistory.value.unshift({
        id: crypto.randomUUID(),
        date: todayIso(),
        part: currentPart.value,
        topic: currentCue.value.topic,
        durationSec,
        fillerCount: result.fillerWords.reduce((sum, item) => sum + item.count, 0),
        transcript: result.transcript,
      })
    } catch (error) {
      scoringError.value = error instanceof Error ? error.message : 'AI 口语评分失败。'
    } finally {
      isScoring.value = false
    }
  }

  function resetSession() {
    isPreparing.value = false
    prepTimeRemaining.value = 0
    isRecording.value = false
    recordTimeElapsed.value = 0
    hasRecorded.value = false
    recordingBlob.value = null
    transcript.value = ''
    analysis.value = null
    rubricResult.value = null
    isScoring.value = false
    scoringError.value = null
  }

  function retake() {
    resetSession()
  }

  return {
    cues, currentPart, currentCue,
    isPreparing, prepTimeRemaining, isRecording, recordTimeElapsed, hasRecorded, recordingBlob,
    transcript, analysis, rubricResult, isScoring, scoringError, recordingHistory,
    formattedPrepTime, formattedRecordTime, targetTime,
    switchPart, nextCue, startPrep, tickPrep, startRecording, tickRecording, stopRecording,
    setRecordingBlob, setScoringError, scoreRecording, retake, resetSession,
  }

  async function persistSpeakingAttempt(result: SpeakingRubricResult, durationSec: number) {
    const auth = useAuthStore()
    if (!auth.user) return

    try {
      await saveSpeakingAttempt({
        userId: auth.user.id,
        part: currentPart.value,
        topic: currentCue.value.topic,
        prompts: currentCue.value.prompts,
        durationSec,
        result,
      })
    } catch (error) {
      debugWarn('[speaking-attempt] cloud-save:error', { error })
    }
  }

  async function recordStudySession(durationSec: number) {
    const auth = useAuthStore()
    if (!auth.user) return
    try {
      await logStudySession(auth.user.id, 'S', Math.max(1, Math.ceil(durationSec / 60)), XP_RULES.complete_recording, {
        requestId: `speaking-${crypto.randomUUID()}`,
      })
    } catch (error) {
      debugWarn('[speaking-session] cloud-save:error', { error })
    }
  }
})

function toSpeakingAnalysis(result: SpeakingRubricResult, durationSec: number): SpeakingAnalysis {
  const wordCount = result.transcript.trim().split(/\s+/).filter(Boolean).length
  const fillerCount = result.fillerWords.reduce((sum, item) => sum + item.count, 0)

  return {
    pauseRatio: wordCount > 0 ? result.pauseCount / wordCount : 0,
    fillerRatio: wordCount > 0 ? fillerCount / wordCount : 0,
    repeatRatio: result.repeatRatio,
    wordsPerMinute: durationSec > 0 ? Math.round((wordCount / durationSec) * 60) : 0,
    speakingTimeSec: durationSec,
    fillerWords: result.fillerWords,
  }
}

function getInitialCue(): CueCard {
  const cue = speakingCueSets.find(item => item.part === 2) ?? speakingCueSets[0]
  if (!cue) throw new Error('Speaking cue pool is empty.')
  return cue
}
