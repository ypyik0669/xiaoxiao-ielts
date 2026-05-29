import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { readingPassages } from '@/services/contentLibrary'

export interface ReadingPassage {
  id: string
  title: string
  content: string
  wordCount: number
  questions: ReadingQuestion[]
}

export interface ReadingQuestion {
  id: number
  type: '填空' | '判断' | '匹配' | '选择'
  question: string
  userAnswer: string
  paragraphRef: number
}

export type ReadingSessionMode = 'practice' | 'mock'
export type ReadingPart = 1 | 2 | 3

export interface CompletedReadingPassage {
  passageId: string
  answers: Record<number, string>
}

export const useReadingStore = defineStore('reading', () => {
  const passage = ref<ReadingPassage>(cloneReadingPassage(getInitialPassage()))
  const sessionMode = ref<ReadingSessionMode>('practice')
  const selectedParts = ref<ReadingPart[]>([1])
  const sessionPassages = ref<ReadingPassage[]>([getInitialPassage()])
  const sessionIndex = ref(0)
  const completedPassages = ref<Record<number, CompletedReadingPassage>>({})
  const readingMinutes = ref(20)
  const phase = ref<'skim' | 'reading' | 'review'>('skim')
  const skimTimeRemaining = ref(90)
  const readingTimeRemaining = ref(20 * 60)
  const timerRunning = ref(false)
  const submittedCorrectCount = ref<number | null>(null)

  const formattedSkimTime = computed(() => {
    return formatSeconds(skimTimeRemaining.value)
  })

  const formattedReadingTime = computed(() => {
    return formatSeconds(readingTimeRemaining.value)
  })

  const correctCount = computed(() => submittedCorrectCount.value ?? 0)
  const totalCount = computed(() => passage.value.questions.length)
  const score = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)
  const sessionQuestionTotal = computed(() =>
    sessionPassages.value.reduce((sum, item) => sum + item.questions.length, 0)
  )
  const completedPassageCount = computed(() => Object.keys(completedPassages.value).length)
  const allMockPassagesComplete = computed(() =>
    sessionMode.value === 'mock' &&
    sessionPassages.value.every((_, index) => Boolean(completedPassages.value[index]))
  )
  const sessionLabel = computed(() =>
    sessionMode.value === 'mock'
      ? '模拟考试 · Full Reading'
      : `实践模式 · Passage ${selectedParts.value.join(' / ')}`
  )

  function startSkim() {
    phase.value = 'skim'
    skimTimeRemaining.value = 90
    timerRunning.value = true
  }

  function tickSkim() {
    if (skimTimeRemaining.value > 0) skimTimeRemaining.value -= 1
    if (skimTimeRemaining.value <= 0) startReading()
  }

  function startReading() {
    phase.value = 'reading'
    if (sessionMode.value !== 'mock' || readingTimeRemaining.value <= 0) {
      readingTimeRemaining.value = readingMinutes.value * 60
    }
    timerRunning.value = true
  }

  function tickReading() {
    if (readingTimeRemaining.value > 0) readingTimeRemaining.value -= 1
    if (readingTimeRemaining.value <= 0) {
      readingTimeRemaining.value = 0
      submitAnswers()
    }
  }

  function submitAnswers(correct?: number) {
    timerRunning.value = false
    submittedCorrectCount.value = typeof correct === 'number' ? correct : null
    phase.value = 'review'
  }

  function resetSession() {
    phase.value = 'skim'
    timerRunning.value = false
    skimTimeRemaining.value = 90
    readingTimeRemaining.value = readingMinutes.value * 60
    submittedCorrectCount.value = null
    passage.value.questions.forEach(q => { q.userAnswer = '' })
  }

  function nextPassage() {
    if (sessionIndex.value < sessionPassages.value.length - 1) {
      sessionIndex.value += 1
      passage.value = cloneReadingPassage(sessionPassages.value[sessionIndex.value])
      resetSession()
      return
    }

    const next = findNextReadingPassage(passage.value, selectedParts.value)
    sessionPassages.value = [next]
    sessionIndex.value = 0
    passage.value = cloneReadingPassage(next)
    resetSession()
  }

  function completeCurrentMockPassage(): boolean {
    if (sessionMode.value !== 'mock' || phase.value !== 'review') return false

    completedPassages.value = {
      ...completedPassages.value,
      [sessionIndex.value]: {
        passageId: passage.value.id,
        answers: Object.fromEntries(passage.value.questions.map(question => [question.id, question.userAnswer])),
      },
    }
    return true
  }

  function advanceMockPassage(): boolean {
    if (!completeCurrentMockPassage()) return false
    if (sessionIndex.value >= sessionPassages.value.length - 1) return false

    sessionIndex.value += 1
    passage.value = cloneReadingPassage(sessionPassages.value[sessionIndex.value])
    phase.value = 'reading'
    timerRunning.value = true
    return true
  }

  function configureSession(mode: ReadingSessionMode, parts: ReadingPart[], minutes?: number) {
    const normalizedParts = mode === 'mock'
      ? ([1, 2, 3] as ReadingPart[])
      : normalizeParts(parts)
    const nextPassages = buildReadingSession(normalizedParts)

    sessionMode.value = mode
    selectedParts.value = normalizedParts
    sessionPassages.value = nextPassages
    sessionIndex.value = 0
    completedPassages.value = {}
    readingMinutes.value = mode === 'mock'
      ? 60
      : Math.max(5, Math.min(90, Math.round(minutes ?? normalizedParts.length * 20)))
    passage.value = cloneReadingPassage(nextPassages[0])
    resetSession()
  }

  return {
    passage, sessionMode, selectedParts, sessionPassages, sessionIndex, completedPassages, readingMinutes,
    phase, skimTimeRemaining, readingTimeRemaining, timerRunning,
    formattedSkimTime, formattedReadingTime, correctCount, totalCount, score,
    sessionQuestionTotal, completedPassageCount, allMockPassagesComplete, sessionLabel,
    startSkim, tickSkim, startReading, tickReading, submitAnswers, resetSession, nextPassage,
    completeCurrentMockPassage, advanceMockPassage, configureSession,
  }
})

function getInitialPassage(): ReadingPassage {
  const passage = readingPassages[0]
  if (!passage) throw new Error('Reading passage pool is empty.')
  return passage
}

function cloneReadingPassage(passage: ReadingPassage): ReadingPassage {
  return {
    ...passage,
    questions: passage.questions.map(question => ({
      ...question,
      userAnswer: '',
    })),
  }
}

function normalizeParts(parts: ReadingPart[]): ReadingPart[] {
  const normalized = Array.from(new Set(parts.filter(isReadingPart))).sort((a, b) => a - b)
  return normalized.length ? normalized : [1]
}

function isReadingPart(value: number): value is ReadingPart {
  return value === 1 || value === 2 || value === 3
}

function buildReadingSession(parts: ReadingPart[]) {
  return parts.map((part) => {
    const passage = readingPassages.find((_, index) => getReadingPart(index) === part)
    if (!passage) throw new Error(`Missing reading content for Passage ${part}.`)
    return passage
  })
}

function findNextReadingPassage(current: ReadingPassage, parts: ReadingPart[]) {
  const allowed = new Set(normalizeParts(parts))
  const candidates = readingPassages.filter((_, index) => allowed.has(getReadingPart(index)))
  const currentIndex = candidates.findIndex(item => item.id === current.id)
  return candidates[(currentIndex + 1 + candidates.length) % candidates.length]
}

function getReadingPart(index: number): ReadingPart {
  return ((index % 3) + 1) as ReadingPart
}

function formatSeconds(totalSeconds: number) {
  const clamped = Math.max(0, totalSeconds)
  const m = Math.floor(clamped / 60)
  const s = clamped % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
