// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SpeakingPage from './speaking.vue'
import { useSpeakingStore } from '@/stores/speaking'
import { scoreSpeakingWithAI } from '@/services/speakingScoring'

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
  return mount(SpeakingPage, {
    global: {
      stubs: {
        SpeakingPromptCard: { template: '<section data-test="prompt-card" />' },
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
