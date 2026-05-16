import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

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

const MOCK_SECTION: ListeningSection = {
  id: 'l-s3-001',
  title: 'Section 3: 学术对话 — 课程讨论',
  sectionNumber: 3,
  description: '你将听到一段学生与导师关于研究项目的对话。注意捕捉关键词、数字和说话者的态度变化。',
  audioUrl: '',
  questions: [
    { id: 1, type: '填空', question: 'The research focuses on ______ change in coastal areas.', correctAnswer: 'climate', userAnswer: '', synonymNote: 'climate → environmental (同义替换)' },
    { id: 2, type: '选择', question: 'How long has the student been working on this project? A) 3 months B) 6 months C) 9 months', correctAnswer: 'B', userAnswer: '', synonymNote: 'half a year → 6 months' },
    { id: 3, type: '填空', question: 'Data was collected from ______ different sites.', correctAnswer: 'five', userAnswer: '', synonymNote: 'a handful of → five' },
    { id: 4, type: '选择', question: 'What is the main problem with the data? A) Too small sample B) Inconsistent methodology C) Outdated sources', correctAnswer: 'B', userAnswer: '', synonymNote: 'not uniform → inconsistent' },
    { id: 5, type: '填空', question: 'The deadline for submission is ______.', correctAnswer: 'March 15th', userAnswer: '', synonymNote: 'the Ides of March → March 15th' },
  ],
  transcript: `Tutor: So, how is your research progressing?
Student: Quite well, thank you. I've been focusing on climate change in coastal areas.
Tutor: Excellent. How long have you been working on this now?
Student: About half a year — I started six months ago.
Tutor: And how many sites did you collect data from?
Student: A handful — five different coastal sites.
Tutor: I see. And have you encountered any issues?
Student: Well, the methodology wasn't uniform across all sites, which makes comparison difficult.
Tutor: That's a common challenge. When is your submission deadline?
Student: March 15th. I still have quite a bit of analysis to complete.`,
}

export const useListeningStore = defineStore('listening', () => {
  const section = ref<ListeningSection>(MOCK_SECTION)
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

  return {
    section, phase, isPlaying, hasPlayed, notes, timeRemaining, playbackTime,
    notesTemplate, correctCount, totalCount, score, formattedTime,
    startPlaying, tick, finishPlaying, submitAnswers, resetSession,
  }
})
