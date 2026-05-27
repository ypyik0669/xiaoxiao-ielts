// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WritingPage from './writing.vue'
import { useWritingStore } from '@/stores/writing'

vi.mock('@/services/dataService', () => ({
  logStudySession: vi.fn(),
  saveErrorLog: vi.fn(),
  saveWritingAttempt: vi.fn(),
}))

vi.mock('@/services/scoring', () => ({
  scoreWritingWithAI: vi.fn(),
}))

function mountWritingPage() {
  setActivePinia(createPinia())
  return mount(WritingPage, {
    global: {
      stubs: {
        WritingPromptCard: { template: '<section data-test="prompt-card" />' },
        WritingRubricPanel: { template: '<aside data-test="rubric-panel" />' },
        DraftDiffViewer: { template: '<div data-test="draft-diff" />' },
        TimerPanel: {
          emits: ['start', 'pause', 'reset'],
          template: `
            <div data-test="timer-panel">
              <button data-test="timer-start" @click="$emit('start')">start</button>
              <button data-test="timer-pause" @click="$emit('pause')">pause</button>
              <button data-test="timer-reset" @click="$emit('reset')">reset</button>
            </div>
          `,
        },
      },
    },
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('writing page timer', () => {
  it('clears the page interval when the writing timer reaches zero', async () => {
    vi.useFakeTimers()
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval')
    const wrapper = mountWritingPage()
    const store = useWritingStore()

    store.setPrompt({
      id: 'component-test-task',
      type: 'task1',
      title: 'Timer regression prompt',
      prompt: 'Summarise the chart.',
      timeLimitMin: 1 / 60,
      checkpoints: [],
    })
    await wrapper.vm.$nextTick()

    await wrapper.find('[data-test="timer-start"]').trigger('click')
    expect(store.timerRunning).toBe(true)

    vi.advanceTimersByTime(1100)
    await wrapper.vm.$nextTick()

    expect(store.timerRunning).toBe(false)
    expect(store.timeRemaining).toBe(0)
    expect(clearIntervalSpy).toHaveBeenCalled()
  })
})
