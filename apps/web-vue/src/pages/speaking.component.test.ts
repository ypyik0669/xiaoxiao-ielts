// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SpeakingPage from './speaking.vue'
import { useSpeakingStore } from '@/stores/speaking'
import { useMockExamStore } from '@/stores/mockExam'
import { scoreSpeakingWithAI } from '@/services/speakingScoring'
import type { SpeakingRubricResult } from '@/types'

const routerPush = vi.hoisted(() => vi.fn())

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}))

vi.mock('@/services/dataService', () => ({
  logStudySession: vi.fn(),
  saveSpeakingAttempt: vi.fn(),
}))

vi.mock('@/services/speakingScoring', () => ({
  scoreSpeakingWithAI: vi.fn(),
}))

class EmptyMediaRecorder {
  state: 'inactive' | 'recording' = 'inactive'
  readonly mimeType = 'audio/webm'
  private readonly listeners = new Map<string, Array<() => void>>()

  constructor(_stream: MediaStream) {}

  addEventListener(event: string, listener: () => void) {
    const listeners = this.listeners.get(event) ?? []
    listeners.push(listener)
    this.listeners.set(event, listeners)
  }

  start() {
    this.state = 'recording'
  }

  stop() {
    this.state = 'inactive'
    for (const listener of this.listeners.get('stop') ?? []) listener()
  }
}

function mountSpeakingPage() {
  setActivePinia(createPinia())
  routerPush.mockClear()
  return mount(SpeakingPage, {
    global: {
      stubs: {
        SpeakingPromptCard: {
          emits: ['switchPart'],
          template: '<section data-test="prompt-card"><button data-test="switch-part" @click="$emit(\'switchPart\', 2)">switch</button></section>',
        },
        TranscriptPanel: { template: '<section data-test="transcript-panel" />' },
        SpeakingAnalysisPanel: { template: '<aside data-test="analysis-panel" />' },
        RecordingHistory: { template: '<aside data-test="recording-history" />' },
        SpeakingRecorder: {
          emits: ['startPrep', 'stop', 'retake'],
          template: `
            <section data-test="recorder">
              <button data-test="start-recording" @click="$emit('startPrep')">start</button>
              <button data-test="stop-recording" @click="$emit('stop')">stop</button>
              <button data-test="retake-recording" @click="$emit('retake')">retake</button>
            </section>
          `,
        },
      },
    },
  })
}

beforeEach(() => {
  routerPush.mockClear()
  vi.stubGlobal('MediaRecorder', EmptyMediaRecorder)
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: vi.fn().mockResolvedValue({
        getTracks: () => [{ stop: vi.fn() }],
      }),
    },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  routerPush.mockClear()
})

describe('speaking page recording guard', () => {
  it('does not send empty immediate recordings to AI scoring', async () => {
    const wrapper = mountSpeakingPage()
    const store = useSpeakingStore()
    store.switchPart(1)
    await wrapper.vm.$nextTick()

    await wrapper.find('[data-test="start-recording"]').trigger('click')
    await flushPromises()
    expect(store.isRecording).toBe(true)

    await wrapper.find('[data-test="stop-recording"]').trigger('click')
    await flushPromises()

    expect(scoreSpeakingWithAI).not.toHaveBeenCalled()
    expect(store.scoringError).toBeTruthy()
    expect(store.hasRecorded).toBe(true)
    expect(store.isScoring).toBe(false)
  })
})

describe('speaking page mode setup', () => {
  it('can start a full speaking mock session from the mode dialog', async () => {
    const wrapper = mountSpeakingPage()
    const store = useSpeakingStore()

    await wrapper.get('header .btn-secondary').trigger('click')
    await wrapper.findAll('.mode-tabs button')[1].trigger('click')
    await wrapper.find('.mode-actions .btn').trigger('click')

    expect(store.selectedParts).toEqual([1, 2, 3])
    expect(store.currentPart).toBe(1)
    expect(wrapper.text()).toContain('模拟考试 · Part 1 + 2 + 3')
  })

  it('advances speaking mock parts and returns to the mock exam shell', async () => {
    const wrapper = mountSpeakingPage()
    const mock = useMockExamStore()
    const store = useSpeakingStore()
    vi.mocked(scoreSpeakingWithAI).mockResolvedValue(makeSpeakingResult())

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()

    await completeCurrentPart(store, wrapper)

    let advanceButton = wrapper.findAll('button').find(button => button.text() === '完成 Part 1，进入下一 Part')
    expect(advanceButton).toBeDefined()
    await advanceButton!.trigger('click')
    expect(store.currentPart).toBe(2)

    await completeCurrentPart(store, wrapper)

    advanceButton = wrapper.findAll('button').find(button => button.text() === '完成 Part 2，进入下一 Part')
    expect(advanceButton).toBeDefined()
    await advanceButton!.trigger('click')
    expect(store.currentPart).toBe(3)

    await completeCurrentPart(store, wrapper)

    const completeButton = wrapper.findAll('button').find(button => button.text() === '完成口语，返回模考')
    const completeAction = completeButton ?? wrapper.find('.mock-actions .btn')
    expect(completeAction.exists()).toBe(true)
    await completeAction.trigger('click')

    expect(mock.status).toBe('score-entry')
    expect(mock.moduleStatuses.S).toBe('completed')
    expect(routerPush).toHaveBeenCalledWith('/mock-tests')
  })

  it('lets a speaking mock continue after valid recording capture even if AI scoring fails', async () => {
    const wrapper = mountSpeakingPage()
    const mock = useMockExamStore()
    const store = useSpeakingStore()
    vi.mocked(scoreSpeakingWithAI).mockRejectedValue(new Error('AI temporarily unavailable'))

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()

    await completeCurrentPart(store, wrapper)

    expect(store.completedParts[1]?.scoringStatus).toBe('failed')
    expect(store.scoringError).toBe('AI temporarily unavailable')
    const advanceButton = wrapper.findAll('button').find(button => button.text() === '完成 Part 1，进入下一 Part')
    expect(advanceButton).toBeDefined()
  })

  it('does not let prompt-card part switching leave a running speaking mock', async () => {
    const wrapper = mountSpeakingPage()
    const mock = useMockExamStore()
    const store = useSpeakingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()
    await flushPromises()
    expect(store.sessionMode).toBe('mock')
    expect(store.currentPart).toBe(1)
    await passSpeakingPreflight(wrapper)

    await wrapper.find('[data-test="switch-part"]').trigger('click')

    expect(store.sessionMode).toBe('mock')
    expect(store.currentPart).toBe(1)
  })

  it('does not expose the practice next-cue shortcut during a running speaking mock', async () => {
    const wrapper = mountSpeakingPage()
    const mock = useMockExamStore()
    const store = useSpeakingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()
    await flushPromises()
    expect(store.sessionMode).toBe('mock')
    expect(store.currentPart).toBe(1)
    expect(wrapper.text()).toContain('模拟考试 · Part 1 + 2 + 3')

    const headerButtons = wrapper.findAll('header button').map(button => button.text())

    expect(headerButtons).not.toContain('选择模式')
    expect(headerButtons).not.toContain('下一题')
    expect(store.currentPart).toBe(1)
  })

  it('keeps speaking mock blocked until the microphone preflight succeeds', async () => {
    const wrapper = mountSpeakingPage()
    const mock = useMockExamStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()
    await flushPromises()

    expect(wrapper.find('.speaking-preflight').exists()).toBe(true)
    await wrapper.findAll('.preflight-actions .btn')[1].trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.speaking-preflight').exists()).toBe(true)
    expect(wrapper.find('[data-test="recorder"]').exists()).toBe(false)

    await wrapper.findAll('.preflight-actions .btn')[0].trigger('click')
    await flushPromises()
    await wrapper.findAll('.preflight-actions .btn')[1].trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.speaking-preflight').exists()).toBe(false)
    expect(wrapper.find('[data-test="recorder"]').exists()).toBe(true)
  })

  it('does not complete the speaking module unless every mock part is complete', async () => {
    const wrapper = mountSpeakingPage()
    const mock = useMockExamStore()
    const store = useSpeakingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()
    await flushPromises()
    await passSpeakingPreflight(wrapper)
    store.sessionIndex = 2
    store.currentCue = store.sessionCues[2]
    store.currentPart = 3
    store.completedParts = {
      3: {
        cueId: store.currentCue.id,
        durationSec: 40,
        blobSize: 5,
        rubricResult: null,
        scoringStatus: 'pending',
      },
    }
    await wrapper.vm.$nextTick()

    const completeButton = wrapper.findAll('button').find(button => button.text() === 'å®Œæˆå£è¯­ï¼Œè¿”å›žæ¨¡è€ƒ')
    const completeAction = completeButton ?? wrapper.find('.mock-actions .btn')
    expect(completeAction.exists()).toBe(true)
    await completeAction.trigger('click')

    expect(mock.status).toBe('running')
    expect(mock.moduleStatuses.S).toBe('active')
    expect(routerPush).not.toHaveBeenCalledWith('/mock-tests')
  })
})

async function completeCurrentPart(store: ReturnType<typeof useSpeakingStore>, wrapper: ReturnType<typeof mount>) {
  store.startRecording()
  const minimumSeconds = store.currentPart === 1 ? 15 : store.currentPart === 2 ? 75 : 40
  for (let i = 0; i < minimumSeconds; i += 1) store.tickRecording()
  store.stopRecording()
  await store.scoreRecording(new Blob(['audio']))
  await wrapper.vm.$nextTick()
}

async function passSpeakingPreflight(wrapper: ReturnType<typeof mount>) {
  if (!wrapper.find('.speaking-preflight').exists()) return
  await wrapper.findAll('.preflight-actions .btn')[0].trigger('click')
  await flushPromises()
  await wrapper.findAll('.preflight-actions .btn')[1].trigger('click')
  await wrapper.vm.$nextTick()
}

function makeSpeakingResult(overrides: Partial<SpeakingRubricResult> = {}): SpeakingRubricResult {
  return {
    FC: makeDimension(7),
    LR: makeDimension(7),
    GRA: makeDimension(7),
    P: makeDimension(7),
    predictedScore: 7,
    topPriority: 'Develop answers with clearer examples.',
    transcript: 'This is a complete spoken answer with clear examples.',
    fillerWords: [],
    pauseCount: 1,
    repeatRatio: 0,
    ...overrides,
  }
}

function makeDimension(score: number) {
  return {
    score,
    tags: ['clear'],
    suggestion: 'Keep the response specific.',
  }
}
