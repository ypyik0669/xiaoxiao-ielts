import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SpeakingAnalysis } from '@/types'

export interface CueCard {
  id: string
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
  followUps?: string[]
  prepTimeSec: number
  targetTimeSec: number
}

const MOCK_CUES: CueCard[] = [
  {
    id: 's-part1-001',
    part: 1,
    topic: 'Work & Studies',
    prompts: ['Do you work or are you a student?', 'What do you like most about your job/studies?'],
    prepTimeSec: 0,
    targetTimeSec: 30,
  },
  {
    id: 's-part2-001',
    part: 2,
    topic: 'Describe a skill you would like to learn',
    prompts: [
      'What the skill is',
      'Why you want to learn it',
      'How you would learn it',
      'And explain how this skill would help you in the future',
    ],
    followUps: ['Why do people often delay learning new skills?', 'Should schools teach more practical skills?'],
    prepTimeSec: 60,
    targetTimeSec: 120,
  },
  {
    id: 's-part3-001',
    part: 3,
    topic: 'Skills & Education',
    prompts: ['How has technology changed the way people learn new skills?', 'Do you think formal education will become less important in the future?'],
    prepTimeSec: 0,
    targetTimeSec: 60,
  },
]

export const useSpeakingStore = defineStore('speaking', () => {
  const cues = ref<CueCard[]>(MOCK_CUES)
  const currentPart = ref<1 | 2 | 3>(2)
  const currentCue = ref<CueCard>(MOCK_CUES[1])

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
      stopRecording()
    }
  }

  function stopRecording() {
    isRecording.value = false
    hasRecorded.value = true
    // Generate mock transcript and analysis
    generateMockAnalysis()
  }

  function setRecordingBlob(blob: Blob) {
    recordingBlob.value = blob
  }

  function generateMockAnalysis() {
    const durationSec = recordTimeElapsed.value || 95
    transcript.value = "Well, um, I think I would like to learn, uh, programming because, you know, it's a very useful skill nowadays. Um, the reason is that technology is everywhere and, like, knowing how to code can open many doors. I would probably start with online courses and, um, practice every day. In the future, this skill would help me, you know, get a better job and, uh, solve problems more efficiently."

    analysis.value = {
      pauseRatio: 0.12,
      fillerRatio: 0.08,
      repeatRatio: 0.05,
      wordsPerMinute: 120,
      speakingTimeSec: durationSec,
      fillerWords: [
        { word: 'um', count: 4 },
        { word: 'uh', count: 2 },
        { word: 'you know', count: 2 },
        { word: 'like', count: 1 },
      ],
    }

    recordingHistory.value.unshift({
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      part: currentPart.value,
      topic: currentCue.value.topic,
      durationSec,
      fillerCount: 9,
      transcript: transcript.value,
    })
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
  }

  function retake() {
    resetSession()
  }

  return {
    cues, currentPart, currentCue,
    isPreparing, prepTimeRemaining, isRecording, recordTimeElapsed, hasRecorded, recordingBlob,
    transcript, analysis, recordingHistory,
    formattedPrepTime, formattedRecordTime, targetTime,
    switchPart, startPrep, tickPrep, startRecording, tickRecording, stopRecording,
    setRecordingBlob, retake, resetSession,
  }
})
