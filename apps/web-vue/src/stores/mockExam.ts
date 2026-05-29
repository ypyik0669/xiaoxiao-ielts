import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useListeningStore } from '@/stores/listening'
import { useReadingStore } from '@/stores/reading'
import { useWritingStore } from '@/stores/writing'
import { useSpeakingStore } from '@/stores/speaking'
import type { SkillKey, SkillScores } from '@/types'

export type MockExamStatus = 'idle' | 'running' | 'score-entry' | 'submitted'
export type MockModuleStatus = 'pending' | 'active' | 'completed'

export interface MockExamModule {
  key: SkillKey
  index: string
  name: string
  route: string
  time: string
  durationMin: number
  desc: string
  status: MockModuleStatus
}

export interface MockExamDraftResult {
  scores: SkillScores
  weaknesses: string[]
}

interface PersistedMockExam {
  status: MockExamStatus
  currentIndex: number
  moduleStatuses: Record<SkillKey, MockModuleStatus>
  startedAt: string | null
  submittedAt: string | null
  draftResult: MockExamDraftResult | null
  requestId: string | null
  moduleStates: Partial<Record<SkillKey, unknown>>
}

const STORAGE_KEY = 'ielts.mockExam.v1'
const MODULES: Omit<MockExamModule, 'status'>[] = [
  { key: 'L', index: '01', name: '听力', route: '/listening', time: '32 分钟', durationMin: 32, desc: '4 个 Section · 40 道题 · 单次播放' },
  { key: 'R', index: '02', name: '阅读', route: '/reading', time: '60 分钟', durationMin: 60, desc: '3 篇 Passage · 40 道题 · 无额外誊写时间' },
  { key: 'W', index: '03', name: '写作', route: '/writing', time: '60 分钟', durationMin: 60, desc: 'Task 1 + Task 2 · 共 400+ 词' },
  { key: 'S', index: '04', name: '口语', route: '/speaking', time: '11-14 分钟', durationMin: 14, desc: 'Part 1 / 2 / 3 · 真实答题节奏' },
]

export const useMockExamStore = defineStore('mockExam', () => {
  const status = ref<MockExamStatus>('idle')
  const currentIndex = ref(0)
  const moduleStatuses = ref<Record<SkillKey, MockModuleStatus>>(makeInitialStatuses())
  const startedAt = ref<string | null>(null)
  const submittedAt = ref<string | null>(null)
  const draftResult = ref<MockExamDraftResult | null>(null)
  const requestId = ref<string | null>(null)
  const moduleStates = ref<Partial<Record<SkillKey, unknown>>>({})

  const modules = computed<MockExamModule[]>(() =>
    MODULES.map(module => ({ ...module, status: moduleStatuses.value[module.key] }))
  )
  const totalDurationMin = computed(() => MODULES.reduce((sum, module) => sum + module.durationMin, 0))
  const currentModule = computed(() => modules.value[Math.min(currentIndex.value, modules.value.length - 1)])
  const completedCount = computed(() => modules.value.filter(module => module.status === 'completed').length)
  const allModulesComplete = computed(() => completedCount.value === modules.value.length)
  const progressPercent = computed(() => Math.round((completedCount.value / modules.value.length) * 100))

  function startMock() {
    status.value = 'running'
    currentIndex.value = 0
    moduleStatuses.value = makeInitialStatuses()
    startedAt.value = new Date().toISOString()
    submittedAt.value = null
    draftResult.value = null
    requestId.value = `mock-${crypto.randomUUID()}`
    moduleStates.value = {}
    activateModule(0)
    persistMock()
  }

  function continueCurrentModule() {
    if (status.value === 'idle' || status.value === 'submitted') startMock()
    if (status.value === 'score-entry') return null
    const module = currentModule.value
    if (module && moduleStatuses.value[module.key] !== 'active') activateModule(currentIndex.value)
    persistMock()
    return currentModule.value.route
  }

  function completeCurrentModule(expectedKey?: SkillKey) {
    if (status.value !== 'running') return false
    const module = currentModule.value
    if (!module) return false
    if (expectedKey && module.key !== expectedKey) return false
    if (moduleStatuses.value[module.key] !== 'active') return false
    moduleStates.value = {
      ...moduleStates.value,
      [module.key]: snapshotSkillModule(module.key),
    }

    moduleStatuses.value = {
      ...moduleStatuses.value,
      [module.key]: 'completed',
    }

    if (currentIndex.value < MODULES.length - 1) {
      currentIndex.value += 1
      activateModule(currentIndex.value)
      persistMock()
      return true
    }

    status.value = 'score-entry'
    persistMock()
    return true
  }

  function submitDraftResult(scores: SkillScores, weaknesses: string[]) {
    if (!allModulesComplete.value) return false
    draftResult.value = { scores, weaknesses }
    submittedAt.value = new Date().toISOString()
    status.value = 'submitted'
    persistCurrentState()
    persistMock()
    return true
  }

  function resetMock() {
    status.value = 'idle'
    currentIndex.value = 0
    moduleStatuses.value = makeInitialStatuses()
    startedAt.value = null
    submittedAt.value = null
    draftResult.value = null
    requestId.value = null
    moduleStates.value = {}
    clearPersistedMock()
  }

  function restoreMock() {
    const persisted = readPersistedMock()
    if (!persisted) return false

    status.value = persisted.status
    currentIndex.value = Math.min(Math.max(persisted.currentIndex, 0), MODULES.length - 1)
    moduleStatuses.value = persisted.moduleStatuses
    startedAt.value = persisted.startedAt
    submittedAt.value = persisted.submittedAt
    draftResult.value = persisted.draftResult
    requestId.value = persisted.requestId
    moduleStates.value = persisted.moduleStates

    if (status.value === 'running') {
      activateModule(currentIndex.value)
      const module = currentModule.value
      if (module) restoreSkillModule(module.key, moduleStates.value[module.key])
      persistMock()
    }

    return true
  }

  function persistCurrentState() {
    const module = currentModule.value
    if (status.value === 'running' && module) {
      moduleStates.value = {
        ...moduleStates.value,
        [module.key]: snapshotSkillModule(module.key),
      }
    }
    persistMock()
  }

  function activateModule(index: number) {
    const module = MODULES[index]
    if (!module) return
    configureSkillModule(module.key)
    moduleStatuses.value = {
      ...moduleStatuses.value,
      [module.key]: moduleStatuses.value[module.key] === 'completed' ? 'completed' : 'active',
    }
  }

  function persistMock() {
    if (typeof localStorage === 'undefined') return
    const payload: PersistedMockExam = {
      status: status.value,
      currentIndex: currentIndex.value,
      moduleStatuses: moduleStatuses.value,
      startedAt: startedAt.value,
      submittedAt: submittedAt.value,
      draftResult: draftResult.value,
      requestId: requestId.value,
      moduleStates: moduleStates.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }

  return {
    status, currentIndex, moduleStatuses, startedAt, submittedAt, draftResult, requestId, moduleStates,
    modules, totalDurationMin, currentModule, completedCount, allModulesComplete, progressPercent,
    startMock, continueCurrentModule, completeCurrentModule, submitDraftResult, resetMock, restoreMock, persistCurrentState,
  }
})

function configureSkillModule(skill: SkillKey) {
  if (skill === 'L') useListeningStore().configureSession('mock', [1, 2, 3, 4])
  if (skill === 'R') useReadingStore().configureSession('mock', [1, 2, 3])
  if (skill === 'W') useWritingStore().configureSession('mock', ['task1', 'task2'])
  if (skill === 'S') useSpeakingStore().configureSession('mock', [1, 2, 3])
}

function snapshotSkillModule(skill: SkillKey): unknown {
  if (skill === 'L') {
    const store = useListeningStore()
    return {
      sessionIndex: store.sessionIndex,
      completedSections: store.completedSections,
      phase: store.phase,
      hasPlayed: store.hasPlayed,
      notes: store.notes,
      timeRemaining: store.timeRemaining,
      playbackTime: store.playbackTime,
      answers: Object.fromEntries(store.section.questions.map(question => [question.id, question.userAnswer])),
    }
  }

  if (skill === 'R') {
    const store = useReadingStore()
    return {
      sessionIndex: store.sessionIndex,
      completedPassages: store.completedPassages,
      phase: store.phase,
      skimTimeRemaining: store.skimTimeRemaining,
      readingTimeRemaining: store.readingTimeRemaining,
      timerRunning: store.timerRunning,
      answers: Object.fromEntries(store.passage.questions.map(question => [question.id, question.userAnswer])),
    }
  }

  if (skill === 'W') {
    const store = useWritingStore()
    return {
      sessionIndex: store.sessionIndex,
      completedTasks: store.completedTasks,
      draft1: store.draft1,
      draft2: store.draft2,
      timeRemaining: store.timeRemaining,
      timerRunning: store.timerRunning,
      hasScored: store.hasScored,
      currentDraft: store.currentDraft,
      rubricResult: store.rubricResult,
    }
  }

  const store = useSpeakingStore()
  return {
    sessionIndex: store.sessionIndex,
    completedParts: store.completedParts,
    isPreparing: store.isPreparing,
    prepTimeRemaining: store.prepTimeRemaining,
    isRecording: store.isRecording,
    recordTimeElapsed: store.recordTimeElapsed,
    hasRecorded: store.hasRecorded,
    transcript: store.transcript,
    analysis: store.analysis,
    rubricResult: store.rubricResult,
  }
}

function restoreSkillModule(skill: SkillKey, state: unknown) {
  const data = asRecord(state)
  if (!data) return

  if (skill === 'L') {
    const store = useListeningStore()
    store.sessionIndex = clampIndex(data.sessionIndex, store.sessionSections.length)
    store.section = {
      ...store.sessionSections[store.sessionIndex],
      questions: store.sessionSections[store.sessionIndex].questions.map(question => ({
        ...question,
        userAnswer: readAnswer(data.answers, question.id),
      })),
    }
    store.completedSections = isPlainObject(data.completedSections) ? data.completedSections as typeof store.completedSections : {}
    if (isListeningPhase(data.phase)) store.phase = data.phase === 'playing' ? 'answering' : data.phase
    store.isPlaying = false
    store.hasPlayed = store.phase === 'prep' ? false : data.hasPlayed === true || data.phase === 'playing'
    store.notes = typeof data.notes === 'string' ? data.notes : ''
    store.timeRemaining = readNumber(data.timeRemaining, store.timeRemaining)
    store.playbackTime = readNumber(data.playbackTime, store.playbackTime)
    return
  }

  if (skill === 'R') {
    const store = useReadingStore()
    store.sessionIndex = clampIndex(data.sessionIndex, store.sessionPassages.length)
    store.passage = {
      ...store.sessionPassages[store.sessionIndex],
      questions: store.sessionPassages[store.sessionIndex].questions.map(question => ({
        ...question,
        userAnswer: readAnswer(data.answers, question.id),
      })),
    }
    store.completedPassages = isPlainObject(data.completedPassages) ? data.completedPassages as typeof store.completedPassages : {}
    if (isReadingPhase(data.phase)) store.phase = data.phase
    store.skimTimeRemaining = readNumber(data.skimTimeRemaining, store.skimTimeRemaining)
    store.readingTimeRemaining = readNumber(data.readingTimeRemaining, store.readingTimeRemaining)
    store.timerRunning = data.timerRunning === true
    return
  }

  if (skill === 'W') {
    const store = useWritingStore()
    store.sessionIndex = clampIndex(data.sessionIndex, store.sessionPrompts.length)
    store.currentPrompt = store.sessionPrompts[store.sessionIndex]
    store.completedTasks = isPlainObject(data.completedTasks) ? data.completedTasks as typeof store.completedTasks : {}
    store.draft1 = typeof data.draft1 === 'string' ? data.draft1 : ''
    store.draft2 = typeof data.draft2 === 'string' ? data.draft2 : ''
    store.timeRemaining = readNumber(data.timeRemaining, store.timeRemaining)
    store.timerRunning = data.timerRunning === true
    store.hasScored = data.hasScored === true
    if (data.currentDraft === 'draft1' || data.currentDraft === 'draft2') store.currentDraft = data.currentDraft
    store.rubricResult = isPlainObject(data.rubricResult) ? data.rubricResult as typeof store.rubricResult : null
    return
  }

  const store = useSpeakingStore()
  store.sessionIndex = clampIndex(data.sessionIndex, store.sessionCues.length)
  store.currentCue = store.sessionCues[store.sessionIndex]
  store.currentPart = store.currentCue.part
  store.completedParts = isPlainObject(data.completedParts) ? data.completedParts as typeof store.completedParts : {}
  const interruptedRecording = data.isPreparing === true || data.isRecording === true
  store.isPreparing = false
  store.prepTimeRemaining = 0
  store.isRecording = false
  store.recordTimeElapsed = interruptedRecording ? 0 : readNumber(data.recordTimeElapsed, 0)
  store.hasRecorded = !interruptedRecording && data.hasRecorded === true
  store.recordingBlob = null
  store.transcript = typeof data.transcript === 'string' ? data.transcript : ''
  store.analysis = isPlainObject(data.analysis) ? data.analysis as typeof store.analysis : null
  store.rubricResult = isPlainObject(data.rubricResult) ? data.rubricResult as typeof store.rubricResult : null
  store.scoringError = interruptedRecording ? '页面刷新中断了当前口语录音，请重新录制本 Part。' : null
}

function makeInitialStatuses(): Record<SkillKey, MockModuleStatus> {
  return { L: 'pending', R: 'pending', W: 'pending', S: 'pending' }
}

function readPersistedMock(): PersistedMockExam | null {
  if (typeof localStorage === 'undefined') return null
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedMockExam>
    if (!isMockStatus(parsed.status)) return null
    if (!parsed.moduleStatuses || !hasValidModuleStatuses(parsed.moduleStatuses)) return null
    return {
      status: parsed.status,
      currentIndex: Number.isInteger(parsed.currentIndex) ? parsed.currentIndex! : 0,
      moduleStatuses: parsed.moduleStatuses,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : null,
      submittedAt: typeof parsed.submittedAt === 'string' ? parsed.submittedAt : null,
      draftResult: parsed.draftResult ?? null,
      requestId: typeof parsed.requestId === 'string' ? parsed.requestId : null,
      moduleStates: isPlainObject(parsed.moduleStates) ? parsed.moduleStates as Partial<Record<SkillKey, unknown>> : {},
    }
  } catch {
    return null
  }
}

function clearPersistedMock() {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

function isMockStatus(value: unknown): value is MockExamStatus {
  return value === 'idle' || value === 'running' || value === 'score-entry' || value === 'submitted'
}

function hasValidModuleStatuses(value: Record<SkillKey, MockModuleStatus>) {
  return ['L', 'R', 'W', 'S'].every((key) => {
    const status = value[key as SkillKey]
    return status === 'pending' || status === 'active' || status === 'completed'
  })
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return isPlainObject(value) ? value as Record<string, unknown> : null
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function clampIndex(value: unknown, length: number) {
  if (!Number.isInteger(value) || length <= 0) return 0
  return Math.min(Math.max(value as number, 0), length - 1)
}

function readNumber(value: unknown, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function readAnswer(value: unknown, questionId: number) {
  const answers = asRecord(value)
  const answer = answers?.[String(questionId)]
  return typeof answer === 'string' ? answer : ''
}

function isListeningPhase(value: unknown): value is ReturnType<typeof useListeningStore>['phase'] {
  return value === 'prep' || value === 'playing' || value === 'answering' || value === 'review'
}

function isReadingPhase(value: unknown): value is ReturnType<typeof useReadingStore>['phase'] {
  return value === 'skim' || value === 'reading' || value === 'review'
}
