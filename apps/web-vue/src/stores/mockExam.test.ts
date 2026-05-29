// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useMockExamStore } from './mockExam'
import { useListeningStore } from './listening'
import { useReadingStore } from './reading'
import { useWritingStore } from './writing'
import { useSpeakingStore } from './speaking'

describe('useMockExamStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('starts with full IELTS module order and configures listening first', () => {
    const mock = useMockExamStore()

    mock.startMock()

    expect(mock.status).toBe('running')
    expect(mock.modules.map(module => module.key)).toEqual(['L', 'R', 'W', 'S'])
    expect(mock.currentModule.key).toBe('L')
    expect(mock.currentModule.status).toBe('active')
    expect(useListeningStore().sessionMode).toBe('mock')
    expect(useListeningStore().selectedParts).toEqual([1, 2, 3, 4])
  })

  it('advances through reading, writing, and speaking mock modules', () => {
    const mock = useMockExamStore()
    mock.startMock()

    mock.completeCurrentModule()
    expect(mock.currentModule.key).toBe('R')
    expect(useReadingStore().sessionMode).toBe('mock')

    mock.completeCurrentModule()
    expect(mock.currentModule.key).toBe('W')
    expect(useWritingStore().selectedTasks).toEqual(['task1', 'task2'])

    mock.completeCurrentModule()
    expect(mock.currentModule.key).toBe('S')
    expect(useSpeakingStore().selectedParts).toEqual([1, 2, 3])

    mock.completeCurrentModule()
    expect(mock.status).toBe('score-entry')
    expect(mock.allModulesComplete).toBe(true)
  })

  it('does not let a repeated page completion skip the next module', () => {
    const mock = useMockExamStore()
    mock.startMock()

    expect(mock.completeCurrentModule('L')).toBe(true)
    expect(mock.currentModule.key).toBe('R')
    expect(mock.completeCurrentModule('L')).toBe(false)

    expect(mock.currentModule.key).toBe('R')
    expect(mock.moduleStatuses.R).toBe('active')
  })

  it('only accepts final scores after every module is complete', () => {
    const mock = useMockExamStore()
    mock.startMock()

    expect(mock.submitDraftResult({ L: 7, R: 7, W: 7, S: 7, overall: 7 }, [])).toBe(false)

    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()

    expect(mock.submitDraftResult({ L: 7, R: 7, W: 6.5, S: 6.5, overall: 7 }, ['写作论证'])).toBe(true)
    expect(mock.status).toBe('submitted')
    expect(mock.draftResult?.weaknesses).toEqual(['写作论证'])
  })

  it('restores an interrupted mock exam and reconfigures the active module', () => {
    const mock = useMockExamStore()
    mock.startMock()
    mock.completeCurrentModule()

    setActivePinia(createPinia())
    const restored = useMockExamStore()

    expect(restored.restoreMock()).toBe(true)
    expect(restored.status).toBe('running')
    expect(restored.currentModule.key).toBe('R')
    expect(restored.moduleStatuses.L).toBe('completed')
    expect(useReadingStore().sessionMode).toBe('mock')
  })

  it('does not reset the active module when continuing from the mock shell', () => {
    const mock = useMockExamStore()
    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()

    const writing = useWritingStore()
    writing.draft1 = 'task one '.repeat(80)

    expect(mock.currentModule.key).toBe('W')
    expect(mock.continueCurrentModule()).toBe('/writing')
    expect(writing.draft1).toContain('task one')
  })

  it('restores active module answers and timers after a page refresh', () => {
    const mock = useMockExamStore()
    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()

    const writing = useWritingStore()
    writing.startTimer()
    writing.tick()
    writing.draft1 = 'saved task one response'
    mock.persistCurrentState()

    setActivePinia(createPinia())
    const restored = useMockExamStore()

    expect(restored.restoreMock()).toBe(true)
    expect(restored.currentModule.key).toBe('W')
    expect(useWritingStore().draft1).toBe('saved task one response')
    expect(useWritingStore().timeRemaining).toBe(60 * 60 - 1)
  })

  it('restores interrupted listening playback as answered state without allowing replay', () => {
    const mock = useMockExamStore()
    mock.startMock()
    const listening = useListeningStore()
    listening.startPlaying()
    listening.tick()
    listening.section.questions[0].userAnswer = 'saved answer'
    mock.persistCurrentState()

    setActivePinia(createPinia())
    const restored = useMockExamStore()

    expect(restored.restoreMock()).toBe(true)
    const restoredListening = useListeningStore()
    expect(restoredListening.phase).toBe('answering')
    expect(restoredListening.hasPlayed).toBe(true)
    expect(restoredListening.isPlaying).toBe(false)
    expect(restoredListening.section.questions[0].userAnswer).toBe('saved answer')
  })

  it('restores interrupted speaking recording to a safe retake state', () => {
    const mock = useMockExamStore()
    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    const speaking = useSpeakingStore()
    speaking.startRecording()
    speaking.tickRecording()
    mock.persistCurrentState()

    setActivePinia(createPinia())
    const restored = useMockExamStore()

    expect(restored.restoreMock()).toBe(true)
    const restoredSpeaking = useSpeakingStore()
    expect(restoredSpeaking.isRecording).toBe(false)
    expect(restoredSpeaking.hasRecorded).toBe(false)
    expect(restoredSpeaking.recordTimeElapsed).toBe(0)
    expect(restoredSpeaking.scoringError).toContain('重新录制')
  })
})
