import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { readingPassages } from '@/services/contentLibrary'
import { isIeltsAnswerCorrect } from '@/services/ieltsAnswer'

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
  correctAnswer: string
  userAnswer: string
  paragraphRef: number
  synonyms: { original: string; replacement: string }[]
}

export const useReadingStore = defineStore('reading', () => {
  const passage = ref<ReadingPassage>(cloneReadingPassage(getInitialPassage()))
  const phase = ref<'skim' | 'reading' | 'review'>('skim')
  const skimTimeRemaining = ref(90)
  const readingTimeRemaining = ref(20 * 60)
  const timerRunning = ref(false)

  const formattedSkimTime = computed(() => {
    const s = skimTimeRemaining.value
    return `00:${String(s).padStart(2, '0')}`
  })

  const formattedReadingTime = computed(() => {
    const m = Math.floor(readingTimeRemaining.value / 60)
    const s = readingTimeRemaining.value % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  const correctCount = computed(() =>
    passage.value.questions.filter(q => isIeltsAnswerCorrect(q.userAnswer, q.correctAnswer)).length
  )
  const totalCount = computed(() => passage.value.questions.length)
  const score = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)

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
    readingTimeRemaining.value = 20 * 60
    timerRunning.value = true
  }

  function tickReading() {
    if (readingTimeRemaining.value > 0) readingTimeRemaining.value -= 1
    if (readingTimeRemaining.value <= 0) {
      readingTimeRemaining.value = 0
      submitAnswers()
    }
  }

  function submitAnswers() {
    timerRunning.value = false
    phase.value = 'review'
  }

  function resetSession() {
    phase.value = 'skim'
    timerRunning.value = false
    skimTimeRemaining.value = 90
    readingTimeRemaining.value = 20 * 60
    passage.value.questions.forEach(q => { q.userAnswer = '' })
  }

  function nextPassage() {
    const currentIndex = readingPassages.findIndex(item => item.id === passage.value.id)
    passage.value = cloneReadingPassage(readingPassages[(currentIndex + 1 + readingPassages.length) % readingPassages.length])
    resetSession()
  }

  return {
    passage, phase, skimTimeRemaining, readingTimeRemaining, timerRunning,
    formattedSkimTime, formattedReadingTime, correctCount, totalCount, score,
    startSkim, tickSkim, startReading, tickReading, submitAnswers, resetSession, nextPassage,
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
      synonyms: question.synonyms.map(synonym => ({ ...synonym })),
    })),
  }
}
