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
const MOCK_MIN_RECORDING_SECONDS: Record<SpeakingPart, number> = {
  1: 15,
  2: 75,
  3: 40,
}

export interface CueCard {
  id: string
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
  followUps?: string[]
  prepTimeSec: number
  targetTimeSec: number
}

export type SpeakingSessionMode = 'practice' | 'mock'
export type SpeakingPart = 1 | 2 | 3

export interface CompletedSpeakingPart {
  cueId: string
  durationSec: number
  blobSize: number
  rubricResult: SpeakingRubricResult | null
  scoringStatus: 'pending' | 'scored' | 'failed'
}

export const useSpeakingStore = defineStore('speaking', () => {
  const cues = ref<CueCard[]>(speakingCueSets)
  const currentPart = ref<SpeakingPart>(2)
  const currentCue = ref<CueCard>(getInitialCue())
  const sessionMode = ref<SpeakingSessionMode>('practice')
  const selectedParts = ref<SpeakingPart[]>([2])
  const sessionCues = ref<CueCard[]>([currentCue.value])
  const sessionIndex = ref(0)
  const completedParts = ref<Partial<Record<SpeakingPart, CompletedSpeakingPart>>>({})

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
  const completedPartCount = computed(() => Object.keys(completedParts.value).length)
  const allMockPartsComplete = computed(() =>
    sessionMode.value === 'mock' &&
    selectedParts.value.every(part => Boolean(completedParts.value[part]))
  )
  const sessionLabel = computed(() =>
    sessionMode.value === 'mock'
      ? '模拟考试 · Part 1 + 2 + 3'
      : `实践模式 · Part ${selectedParts.value.join(' / ')}`
  )

  function switchPart(part: SpeakingPart) {
    currentPart.value = part
    currentCue.value = cues.value.find(c => c.part === part) || cues.value[0]
    sessionMode.value = 'practice'
    selectedParts.value = [part]
    sessionCues.value = [currentCue.value]
    sessionIndex.value = 0
    completedParts.value = {}
    resetSession()
  }

  function nextCue() {
    if (sessionIndex.value < sessionCues.value.length - 1) {
      sessionIndex.value += 1
      currentCue.value = sessionCues.value[sessionIndex.value]
      currentPart.value = currentCue.value.part
      resetSession()
      return
    }

    const pool = cues.value.filter(cue => cue.part === currentPart.value)
    const currentIndex = pool.findIndex(cue => cue.id === currentCue.value.id)
    currentCue.value = pool[(currentIndex + 1 + pool.length) % pool.length]
    sessionCues.value = [currentCue.value]
    sessionIndex.value = 0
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
    const minDurationSec = sessionMode.value === 'mock'
      ? MOCK_MIN_RECORDING_SECONDS[currentPart.value]
      : MIN_SCORABLE_RECORDING_SEC
    if (blob.size <= 0 || durationSec < minDurationSec) {
      scoringError.value = sessionMode.value === 'mock'
        ? `本 Part 录音太短，请至少录满 ${minDurationSec} 秒后再进入下一项。`
        : SHORT_RECORDING_MESSAGE
      isScoring.value = false
      return
    }
    if (sessionMode.value === 'mock') {
      markCurrentMockPartComplete(durationSec, blob.size, null, 'pending')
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
      if (sessionMode.value === 'mock') markCurrentMockPartComplete(durationSec, blob.size, result, 'scored')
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
      if (sessionMode.value === 'mock') markCurrentMockPartComplete(durationSec, blob.size, null, 'failed')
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
    if (sessionMode.value === 'mock') {
      const { [currentPart.value]: _current, ...remaining } = completedParts.value
      completedParts.value = remaining
    }
    resetSession()
  }

  function configureSession(mode: SpeakingSessionMode, parts: SpeakingPart[]) {
    const normalizedParts = mode === 'mock'
      ? ([1, 2, 3] as SpeakingPart[])
      : normalizeParts(parts)
    const nextCues = buildSpeakingSession(cues.value, normalizedParts)

    sessionMode.value = mode
    selectedParts.value = normalizedParts
    sessionCues.value = nextCues
    sessionIndex.value = 0
    completedParts.value = {}
    currentCue.value = nextCues[0]
    currentPart.value = currentCue.value.part
    resetSession()
  }

  return {
    cues, currentPart, currentCue, sessionMode, selectedParts, sessionCues, sessionIndex, completedParts, sessionLabel,
    isPreparing, prepTimeRemaining, isRecording, recordTimeElapsed, hasRecorded, recordingBlob,
    transcript, analysis, rubricResult, isScoring, scoringError, recordingHistory,
    formattedPrepTime, formattedRecordTime, targetTime, completedPartCount, allMockPartsComplete,
    switchPart, nextCue, startPrep, tickPrep, startRecording, tickRecording, stopRecording,
    setRecordingBlob, setScoringError, scoreRecording, retake, resetSession, configureSession,
  }

  function markCurrentMockPartComplete(
    durationSec: number,
    blobSize: number,
    result: SpeakingRubricResult | null,
    scoringStatus: CompletedSpeakingPart['scoringStatus'],
  ) {
    completedParts.value = {
      ...completedParts.value,
      [currentPart.value]: {
        cueId: currentCue.value.id,
        durationSec,
        blobSize,
        rubricResult: result,
        scoringStatus,
      },
    }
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

function normalizeParts(parts: SpeakingPart[]): SpeakingPart[] {
  const normalized = Array.from(new Set(parts.filter(isSpeakingPart))).sort((a, b) => a - b)
  return normalized.length ? normalized : [2]
}

function isSpeakingPart(value: number): value is SpeakingPart {
  return value === 1 || value === 2 || value === 3
}

function buildSpeakingSession(cues: CueCard[], parts: SpeakingPart[]) {
  return parts.map((part) => {
    const cue = cues.find(item => item.part === part)
    if (!cue) throw new Error(`Missing speaking content for Part ${part}.`)
    return cue
  })
}
