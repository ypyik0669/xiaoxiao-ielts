import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RubricResult } from '@/types'
import { XP_RULES } from '@/types'
import { scoreWritingWithAI } from '@/services/scoring'
import { useDashboardStore } from '@/stores/dashboard'
import { useAuthStore } from '@/stores/supabase-auth'
import { logStudySession, saveErrorLog as saveErrorLogToCloud, saveWritingAttempt } from '@/services/dataService'
import { writingPrompts } from '@/services/contentLibrary'
import { todayIso } from '@/services/privateStudyPlan'
import { debugWarn } from '@/services/debugLog'

export interface WritingPrompt {
  id: string
  type: 'task1' | 'task2'
  title: string
  prompt: string
  timeLimitMin: number
  checkpoints: string[]
}

export const useWritingStore = defineStore('writing', () => {
  const currentPrompt = ref<WritingPrompt>(getInitialPrompt())

  const draft1 = ref('')
  const draft2 = ref('')
  const rubricResult = ref<RubricResult | null>(null)
  const timeRemaining = ref(40 * 60)
  const timerRunning = ref(false)
  const hasScored = ref(false)
  const currentDraft = ref<'draft1' | 'draft2'>('draft1')
  const isScoring = ref(false)
  const scoringError = ref<string | null>(null)
  const lastAttemptId = ref<string | null>(null)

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

  function nextPrompt(type = currentPrompt.value.type) {
    const pool = writingPrompts.filter(prompt => prompt.type === type)
    const currentIndex = pool.findIndex(prompt => prompt.id === currentPrompt.value.id)
    currentPrompt.value = pool[(currentIndex + 1 + pool.length) % pool.length]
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

  async function submitDraft1() {
    if (!draft1.value.trim()) return
    timerRunning.value = false
    isScoring.value = true
    scoringError.value = null
    try {
      rubricResult.value = await scoreWritingWithAI(
        draft1.value,
        `${currentPrompt.value.title}. ${currentPrompt.value.prompt}`,
        currentPrompt.value.type
      )
      await persistAttempt()
      await recordStudySession('W', currentPrompt.value.timeLimitMin, XP_RULES.complete_draft1, `writing-draft1-${lastAttemptId.value}`)
      hasScored.value = true
      currentDraft.value = 'draft2'
    } catch (error) {
      scoringError.value = error instanceof Error ? error.message : '评分失败，请稍后重试。'
    } finally {
      isScoring.value = false
    }
  }

  async function submitDraft2() {
    if (!draft1.value.trim() || !draft2.value.trim()) return
    timerRunning.value = false
    isScoring.value = true
    scoringError.value = null
    try {
      rubricResult.value = await scoreWritingWithAI(
        draft2.value,
        `${currentPrompt.value.title}. ${currentPrompt.value.prompt}`,
        currentPrompt.value.type,
        { previousDraft: draft1.value }
      )
      await persistAttempt()
      await recordStudySession('W', currentPrompt.value.timeLimitMin, XP_RULES.complete_draft2, `writing-draft2-${lastAttemptId.value ?? crypto.randomUUID()}`)
      hasScored.value = true
      currentDraft.value = 'draft2'
    } catch (error) {
      scoringError.value = error instanceof Error ? error.message : '二稿评分失败，请稍后重试。'
    } finally {
      isScoring.value = false
    }
  }

  async function saveErrorLog(): Promise<boolean> {
    if (!rubricResult.value) return false
    const dashboard = useDashboardStore()
    const auth = useAuthStore()
    const tag = rubricResult.value.topPriority.split('—')[0]?.trim() || '写作待改进'
    const error = {
      id: crypto.randomUUID(),
      skill: 'W',
      tag,
      description: rubricResult.value.topPriority,
      createdAt: todayIso(),
      resolved: false,
    } satisfies import('@/types').ErrorLog

    dashboard.addRecentError(error)

    if (auth.user) {
      try {
        await persistAttempt()
        await saveErrorLogToCloud(error, auth.user.id)
        await recordStudySession('W', 5, XP_RULES.complete_error_log, `writing-error-${error.id}`)
      } catch (error) {
        debugWarn('[writing-error-log] cloud-save:error', { error })
      }
    }

    return true
  }

  function resetSession() {
    draft1.value = ''
    draft2.value = ''
    rubricResult.value = null
    lastAttemptId.value = null
    hasScored.value = false
    currentDraft.value = 'draft1'
    isScoring.value = false
    scoringError.value = null
    timeRemaining.value = currentPrompt.value.timeLimitMin * 60
    timerRunning.value = false
  }

  return {
    currentPrompt, draft1, draft2, rubricResult,
    timeRemaining, timerRunning, hasScored, currentDraft, isScoring, scoringError,
    wordCount1, wordCount2, wordCount, minWords,
    formattedTime, timerColor, isTimerCritical,
    predictedScore, topPriority,
    setPrompt, nextPrompt, startTimer, pauseTimer, resumeTimer, tick,
    submitDraft1, submitDraft2, saveErrorLog, resetSession,
  }

  async function persistAttempt() {
    const auth = useAuthStore()
    if (!auth.user || !rubricResult.value) return

    try {
      lastAttemptId.value = await saveWritingAttempt({
        id: lastAttemptId.value ?? undefined,
        userId: auth.user.id,
        prompt: `${currentPrompt.value.title}. ${currentPrompt.value.prompt}`,
        taskType: currentPrompt.value.type,
        draft1: draft1.value,
        draft2: draft2.value || undefined,
        rubric: rubricResult.value,
      })
    } catch (error) {
      debugWarn('[writing-attempt] cloud-save:error', { error })
    }
  }

  async function recordStudySession(skill: string, durationMin: number, xp: number, requestId: string) {
    const auth = useAuthStore()
    if (!auth.user) return
    try {
      await logStudySession(auth.user.id, skill, durationMin, xp, {
        requestId,
      })
    } catch (error) {
      debugWarn('[writing-session] cloud-save:error', { error })
    }
  }
})

function getInitialPrompt(): WritingPrompt {
  const prompt = writingPrompts.find(item => item.type === 'task2') ?? writingPrompts[0]
  if (!prompt) throw new Error('Writing prompt pool is empty.')
  return prompt
}
