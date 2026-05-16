import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RubricResult } from '@/types'

export interface WritingPrompt {
  id: string
  type: 'task1' | 'task2'
  title: string
  prompt: string
  timeLimitMin: number
  checkpoints: string[]
}

export const useWritingStore = defineStore('writing', () => {
  const currentPrompt = ref<WritingPrompt>({
    id: 'w-task2-opinion-001',
    type: 'task2',
    title: 'Universities should focus more on employable skills than academic theory',
    prompt: 'To what extent do you agree or disagree?',
    timeLimitMin: 40,
    checkpoints: [
      '有没有明确立场',
      '每段是否只有一个主论点',
      '是否给出解释而不仅是观点',
      '结论是否回扣立场',
    ],
  })

  const draft1 = ref('')
  const draft2 = ref('')
  const rubricResult = ref<RubricResult | null>(null)
  const timeRemaining = ref(40 * 60)
  const timerRunning = ref(false)
  const hasScored = ref(false)
  const currentDraft = ref<'draft1' | 'draft2'>('draft1')

  const wordCount1 = computed(() =>
    draft1.value.trim() ? draft1.value.trim().split(/\s+/).length : 0
  )
  const wordCount2 = computed(() =>
    draft2.value.trim() ? draft2.value.trim().split(/\s+/).length : 0
  )
  const wordCount = computed(() =>
    currentDraft.value === 'draft1' ? wordCount1.value : wordCount2.value
  )
  const minWords = computed(() => (currentPrompt.value.type === 'task2' ? 250 : 150))

  const formattedTime = computed(() => {
    const m = Math.floor(timeRemaining.value / 60)
    const s = timeRemaining.value % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  const timerColor = computed<'green' | 'amber' | 'red'>(() => {
    const total = currentPrompt.value.timeLimitMin * 60
    const ratio = timeRemaining.value / total
    if (ratio > 0.5) return 'green'
    if (ratio > 0.25) return 'amber'
    return 'red'
  })

  const isTimerCritical = computed(() => timerColor.value === 'red' && timerRunning.value)
  const predictedScore = computed(() => rubricResult.value?.predictedScore ?? null)
  const topPriority = computed(() => rubricResult.value?.topPriority ?? null)

  function setPrompt(prompt: WritingPrompt) {
    currentPrompt.value = prompt
    resetSession()
  }

  function startTimer() {
    if (timerRunning.value) return
    timeRemaining.value = currentPrompt.value.timeLimitMin * 60
    timerRunning.value = true
  }

  function pauseTimer() { timerRunning.value = false }

  function resumeTimer() {
    if (timerRunning.value) return
    if (timeRemaining.value <= 0) return
    timerRunning.value = true
  }

  function tick() {
    if (!timerRunning.value) return
    timeRemaining.value -= 1
    if (timeRemaining.value <= 0) {
      timeRemaining.value = 0
      timerRunning.value = false
    }
  }

  function submitDraft1() {
    if (!draft1.value.trim()) return
    timerRunning.value = false
    rubricResult.value = {
      TR: { score: 5.0, tags: ['立场明确', '论证展开不足'], suggestion: '重写主体段二，加入"解释-例子-结果"三层展开' },
      CC: { score: 5.5, tags: ['段落清晰', '衔接词机械'], suggestion: '减少 but/however，尝试 while/whereas' },
      LR: { score: 5.0, tags: ['词类变换不足', '同词重复高'], suggestion: '为核心论点词汇补充3个同义替换' },
      GRA: { score: 5.0, tags: ['简单句稳定', '复杂从句错误'], suggestion: '复训条件句和定语从句结构' },
      predictedScore: 5.0,
      topPriority: '论证展开 — 主体段需要"解释+例子+结果"三层',
    }
    hasScored.value = true
    currentDraft.value = 'draft2'
  }

  function saveErrorLog() {
    console.log('Error log saved:', rubricResult.value)
  }

  function resetSession() {
    draft1.value = ''
    draft2.value = ''
    rubricResult.value = null
    hasScored.value = false
    currentDraft.value = 'draft1'
    timeRemaining.value = currentPrompt.value.timeLimitMin * 60
    timerRunning.value = false
  }

  return {
    currentPrompt, draft1, draft2, rubricResult,
    timeRemaining, timerRunning, hasScored, currentDraft,
    wordCount1, wordCount2, wordCount, minWords,
    formattedTime, timerColor, isTimerCritical,
    predictedScore, topPriority,
    setPrompt, startTimer, pauseTimer, resumeTimer, tick,
    submitDraft1, saveErrorLog, resetSession,
  }
})
