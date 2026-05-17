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
  transcript: string
}

export interface ListeningQuestion {
  id: number
  type: '填空' | '选择' | '匹配'
  question: string
  correctAnswer: string
  userAnswer: string
  synonymNote?: string
}

export const useListeningStore = defineStore('listening', () => {
  const section = ref<ListeningSection>(listeningSections[0])
  const phase = ref<'prep' | 'playing' | 'answering' | 'review'>('prep')
  const isPlaying = ref(false)
  const hasPlayed = ref(false)
  const notes = ref('')
  const timeRemaining = ref(0)
  const playbackTime = ref(0)

  const notesTemplate = `地点/时间：
人物/关系：
数字/事实：
关键词：
信号词：`

  const correctCount = computed(() =>
    section.value.questions.filter(q => q.userAnswer.trim().toLowerCase() === q.correctAnswer.toLowerCase()).length
  )
  const totalCount = computed(() => section.value.questions.length)
  const score = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)

  const formattedTime = computed(() => {
    const m = Math.floor(timeRemaining.value / 60)
    const s = timeRemaining.value % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  function startPlaying() {
    if (hasPlayed.value) return
    isPlaying.value = true
    phase.value = 'playing'
    timeRemaining.value = section.value.sectionNumber === 4 ? 30 * 60 : 20 * 60
    playbackTime.value = 0
  }

  function tick() {
    if (!isPlaying.value) return
    playbackTime.value += 1
    timeRemaining.value -= 1
  }

  function finishPlaying() {
    isPlaying.value = false
    hasPlayed.value = true
    phase.value = 'answering'
    timeRemaining.value = 10 * 60 // 10 min to answer
  }

  function submitAnswers() {
    phase.value = 'review'
  }

  function resetSession() {
    phase.value = 'prep'
    isPlaying.value = false
    hasPlayed.value = false
    notes.value = ''
    timeRemaining.value = 0
    playbackTime.value = 0
    section.value.questions.forEach(q => { q.userAnswer = '' })
  }

  function nextSection() {
    const currentIndex = listeningSections.findIndex(item => item.id === section.value.id)
    section.value = listeningSections[(currentIndex + 1 + listeningSections.length) % listeningSections.length]
    resetSession()
  }

  return {
    section, phase, isPlaying, hasPlayed, notes, timeRemaining, playbackTime,
    notesTemplate, correctCount, totalCount, score, formattedTime,
    startPlaying, tick, finishPlaying, submitAnswers, resetSession, nextSection,
  }
})
