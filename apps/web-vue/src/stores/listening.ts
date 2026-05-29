import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { listeningSections } from '@/services/contentLibrary'

export interface ListeningSection {
  id: string
  title: string
  sectionNumber: number
  description: string
  audioUrl: string
  questions: ListeningQuestion[]
}

export interface ListeningQuestion {
  id: number
  type: '填空' | '选择' | '匹配'
  question: string
  userAnswer: string
}

export type ListeningSessionMode = 'practice' | 'mock'
export type ListeningPart = 1 | 2 | 3 | 4

export interface CompletedListeningSection {
  sectionId: string
  answers: Record<number, string>
}

export const useListeningStore = defineStore('listening', () => {
  const section = ref<ListeningSection>(cloneListeningSection(getInitialSection()))
  const sessionMode = ref<ListeningSessionMode>('practice')
  const selectedParts = ref<ListeningPart[]>([1])
  const sessionSections = ref<ListeningSection[]>([getInitialSection()])
  const sessionIndex = ref(0)
  const completedSections = ref<Record<number, CompletedListeningSection>>({})
  const sessionMinutes = ref(8)
  const phase = ref<'prep' | 'playing' | 'answering' | 'review'>('prep')
  const isPlaying = ref(false)
  const hasPlayed = ref(false)
  const notes = ref('')
  const timeRemaining = ref(0)
  const playbackTime = ref(0)
  const submittedCorrectCount = ref<number | null>(null)

  const notesTemplate = `地点/时间：
人物/关系：
数字/事实：
关键词：
信号词：`

  const correctCount = computed(() => submittedCorrectCount.value ?? 0)
  const totalCount = computed(() => section.value.questions.length)
  const score = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)
  const sessionQuestionTotal = computed(() =>
    sessionSections.value.reduce((sum, item) => sum + item.questions.length, 0)
  )
  const completedSectionCount = computed(() => Object.keys(completedSections.value).length)
  const allMockSectionsComplete = computed(() =>
    sessionMode.value === 'mock' &&
    sessionSections.value.every((_, index) => Boolean(completedSections.value[index]))
  )
  const sessionLabel = computed(() =>
    sessionMode.value === 'mock'
      ? '模拟考试 · Full Listening'
      : `实践模式 · Part ${selectedParts.value.join(' / ')}`
  )

  const formattedTime = computed(() => {
    const m = Math.floor(timeRemaining.value / 60)
    const s = timeRemaining.value % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  function startPlaying() {
    if (hasPlayed.value) return
    isPlaying.value = true
    phase.value = 'playing'
    timeRemaining.value = sessionMinutes.value * 60
    playbackTime.value = 0
  }

  function pausePlaying() {
    if (!isPlaying.value || hasPlayed.value) return
    isPlaying.value = false
    phase.value = 'playing'
  }

  function resumePlaying() {
    if (hasPlayed.value) return
    isPlaying.value = true
    phase.value = 'playing'
    if (timeRemaining.value <= 0) timeRemaining.value = sessionMinutes.value * 60
  }

  function tick() {
    if (!isPlaying.value) return
    playbackTime.value += 1
    timeRemaining.value -= 1
  }

  function setPlaybackTime(seconds: number) {
    playbackTime.value = Math.max(0, Math.floor(seconds))
  }

  function finishPlaying() {
    isPlaying.value = false
    hasPlayed.value = true
    phase.value = 'answering'
    timeRemaining.value = 10 * 60 // 10 min to answer
  }

  function submitAnswers(correct?: number) {
    submittedCorrectCount.value = typeof correct === 'number' ? correct : null
    phase.value = 'review'
  }

  function resetPlaybackState() {
    phase.value = 'prep'
    isPlaying.value = false
    hasPlayed.value = false
    timeRemaining.value = 0
    playbackTime.value = 0
    submittedCorrectCount.value = null
  }

  function resetSession() {
    resetPlaybackState()
    notes.value = ''
    section.value.questions.forEach(q => { q.userAnswer = '' })
  }

  function nextSection() {
    if (sessionIndex.value < sessionSections.value.length - 1) {
      sessionIndex.value += 1
      section.value = cloneListeningSection(sessionSections.value[sessionIndex.value])
      resetSession()
      return
    }

    const next = findNextListeningSection(section.value, selectedParts.value)
    sessionSections.value = [next]
    sessionIndex.value = 0
    section.value = cloneListeningSection(next)
    resetSession()
  }

  function completeCurrentMockSection(): boolean {
    if (sessionMode.value !== 'mock' || phase.value !== 'review') return false

    completedSections.value = {
      ...completedSections.value,
      [sessionIndex.value]: {
        sectionId: section.value.id,
        answers: Object.fromEntries(section.value.questions.map(question => [question.id, question.userAnswer])),
      },
    }
    return true
  }

  function advanceMockSection(): boolean {
    if (!completeCurrentMockSection()) return false
    if (sessionIndex.value >= sessionSections.value.length - 1) return false

    sessionIndex.value += 1
    section.value = cloneListeningSection(sessionSections.value[sessionIndex.value])
    resetSession()
    return true
  }

  function configureSession(mode: ListeningSessionMode, parts: ListeningPart[], minutes?: number) {
    const normalizedParts = mode === 'mock'
      ? ([1, 2, 3, 4] as ListeningPart[])
      : normalizeParts(parts)
    const nextSections = buildListeningSession(normalizedParts)

    sessionMode.value = mode
    selectedParts.value = normalizedParts
    sessionSections.value = nextSections
    sessionIndex.value = 0
    completedSections.value = {}
    sessionMinutes.value = mode === 'mock'
      ? 32
      : Math.max(5, Math.min(60, Math.round(minutes ?? normalizedParts.length * 8)))
    section.value = cloneListeningSection(nextSections[0])
    resetSession()
  }

  return {
    section, sessionMode, selectedParts, sessionSections, sessionIndex, completedSections, sessionMinutes,
    phase, isPlaying, hasPlayed, notes, timeRemaining, playbackTime,
    notesTemplate, correctCount, totalCount, score, sessionQuestionTotal, completedSectionCount, allMockSectionsComplete, sessionLabel, formattedTime,
    startPlaying, pausePlaying, resumePlaying, tick, setPlaybackTime, finishPlaying, submitAnswers, resetPlaybackState, resetSession, nextSection,
    completeCurrentMockSection, advanceMockSection, configureSession,
  }
})

function getInitialSection(): ListeningSection {
  const section = listeningSections[0]
  if (!section) throw new Error('Listening section pool is empty.')
  return section
}

function cloneListeningSection(section: ListeningSection): ListeningSection {
  return {
    ...section,
    questions: section.questions.map(question => ({ ...question, userAnswer: '' })),
  }
}

function normalizeParts(parts: ListeningPart[]): ListeningPart[] {
  const normalized = Array.from(new Set(parts.filter(isListeningPart))).sort((a, b) => a - b)
  return normalized.length ? normalized : [1]
}

function isListeningPart(value: number): value is ListeningPart {
  return value === 1 || value === 2 || value === 3 || value === 4
}

function buildListeningSession(parts: ListeningPart[]) {
  return parts.map((part) => {
    const section = listeningSections.find(item => item.sectionNumber === part)
    if (!section) throw new Error(`Missing listening content for Part ${part}.`)
    return section
  })
}

function findNextListeningSection(current: ListeningSection, parts: ListeningPart[]) {
  const allowed = new Set(normalizeParts(parts))
  const candidates = listeningSections.filter(item => allowed.has(item.sectionNumber as ListeningPart))
  const currentIndex = candidates.findIndex(item => item.id === current.id)
  return candidates[(currentIndex + 1 + candidates.length) % candidates.length]
}
