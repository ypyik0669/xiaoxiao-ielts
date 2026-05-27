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

describe('writing page second draft scoring', () => {
  it('lets the learner submit draft2 for a fresh AI score', async () => {
    const wrapper = mountWritingPage()
    const store = useWritingStore()
    const submitDraft2 = vi.spyOn(store, 'submitDraft2').mockResolvedValue()

    store.hasScored = true
    store.currentDraft = 'draft2'
    store.draft1 = 'word '.repeat(250)
    store.draft2 = 'word '.repeat(260)
    await wrapper.vm.$nextTick()

    const button = wrapper.find('[data-test="submit-draft2"]')
    expect(button.exists()).toBe(true)

    await button.trigger('click')

    expect(submitDraft2).toHaveBeenCalled()
  })

  it('keeps the draft2 retry action visible after a scoring error', async () => {
    const wrapper = mountWritingPage()
    const store = useWritingStore()

    store.hasScored = true
    store.currentDraft = 'draft2'
    store.draft1 = 'word '.repeat(250)
    store.draft2 = 'word '.repeat(260)
    store.scoringError = 'AI scoring failed.'
    await wrapper.vm.$nextTick()

    expect(wrapper.find('[data-test="submit-draft2"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('AI scoring failed.')
  })
})
