import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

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

const MOCK_PASSAGE: ReadingPassage = {
  id: 'r-p1-001',
  title: 'The Impact of Climate Change on Marine Ecosystems',
  wordCount: 350,
  content: `Climate change is fundamentally altering marine ecosystems across the globe. Rising ocean temperatures have triggered widespread coral bleaching events, with the Great Barrier Reef losing approximately 50% of its coral cover over the past three decades.

The acidification of seawater, caused by increased absorption of atmospheric carbon dioxide, poses another significant threat. Marine organisms with calcium carbonate shells, including mollusks and certain plankton species, face increasing difficulty in maintaining their protective structures. This has cascading effects throughout the marine food web.

Scientists have observed that fish populations are migrating toward cooler waters at an average rate of 70 kilometers per decade. This shift disrupts established fishing industries and alters predator-prey relationships that have remained stable for millennia.

However, some species have demonstrated remarkable adaptability. Certain coral species in the Red Sea have shown unexpected resilience to elevated temperatures, offering potential insights for conservation efforts. Researchers are studying these resilient populations to understand the genetic mechanisms that enable their survival.

The preservation of marine biodiversity requires immediate international cooperation. Marine protected areas have proven effective when properly enforced, showing 30% higher fish biomass compared to unprotected areas. Combining such measures with reduced carbon emissions offers the most promising path forward for ocean conservation.`,
  questions: [
    {
      id: 1, type: '填空',
      question: 'The Great Barrier Reef has lost ______ of its coral cover.',
      correctAnswer: '50%', userAnswer: '', paragraphRef: 1,
      synonyms: [{ original: 'approximately 50%', replacement: '50%' }],
    },
    {
      id: 2, type: '判断',
      question: 'All marine organisms are negatively affected by ocean acidification. (True/False/Not Given)',
      correctAnswer: 'False', userAnswer: '', paragraphRef: 2,
      synonyms: [{ original: 'organisms with calcium carbonate shells', replacement: 'certain species' }],
    },
    {
      id: 3, type: '填空',
      question: 'Fish populations are moving to cooler waters at a rate of ______ per decade.',
      correctAnswer: '70 kilometers', userAnswer: '', paragraphRef: 3,
      synonyms: [{ original: '70 kilometers per decade', replacement: '70 kilometers' }],
    },
    {
      id: 4, type: '选择',
      question: 'What makes Red Sea corals significant? A) Their age B) Their heat resilience C) Their size D) Their color',
      correctAnswer: 'B', userAnswer: '', paragraphRef: 4,
      synonyms: [{ original: 'resilience to elevated temperatures', replacement: 'heat resilience' }],
    },
    {
      id: 5, type: '填空',
      question: 'Marine protected areas show ______ higher fish biomass.',
      correctAnswer: '30%', userAnswer: '', paragraphRef: 5,
      synonyms: [{ original: '30% higher fish biomass', replacement: '30%' }],
    },
  ],
}

export const useReadingStore = defineStore('reading', () => {
  const passage = ref<ReadingPassage>(MOCK_PASSAGE)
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
    passage.value.questions.filter(q => q.userAnswer.trim().toLowerCase() === q.correctAnswer.toLowerCase()).length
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

  return {
    passage, phase, skimTimeRemaining, readingTimeRemaining, timerRunning,
    formattedSkimTime, formattedReadingTime, correctCount, totalCount, score,
    startSkim, tickSkim, startReading, tickReading, submitAnswers, resetSession,
  }
})
