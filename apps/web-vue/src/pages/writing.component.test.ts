// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WritingPage from './writing.vue'
import { useWritingStore } from '@/stores/writing'
import { useMockExamStore } from '@/stores/mockExam'

const routerPush = vi.hoisted(() => vi.fn())

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}))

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
  routerPush.mockClear()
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
  routerPush.mockClear()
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

describe('writing page mode setup', () => {
  it('can start a full writing mock session from the mode dialog', async () => {
    const wrapper = mountWritingPage()
    const store = useWritingStore()

    await wrapper.get('header .btn-secondary').trigger('click')
    await wrapper.findAll('.mode-tabs button')[1].trigger('click')
    await wrapper.find('.mode-actions .btn').trigger('click')

    expect(store.selectedTasks).toEqual(['task1', 'task2'])
    expect(store.currentPrompt.type).toBe('task1')
    expect(wrapper.text()).toContain('模拟考试 · Task 1 + Task 2')
  })

  it('advances writing mock tasks and returns to the mock exam shell', async () => {
    const wrapper = mountWritingPage()
    const mock = useMockExamStore()
    const store = useWritingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('header button').map(button => button.text())).not.toContain('选择模式')

    store.draft1 = 'word '.repeat(150)
    await wrapper.vm.$nextTick()

    const advanceButton = wrapper.findAll('button').find(button => button.text() === '完成 Task 1，进入下一题')
    expect(advanceButton).toBeDefined()

    await advanceButton!.trigger('click')
    expect(store.currentPrompt.type).toBe('task2')

    store.draft1 = 'word '.repeat(250)
    await wrapper.vm.$nextTick()

    const completeButton = wrapper.findAll('button').find(button => button.text() === '完成写作，返回模考')
    expect(completeButton).toBeDefined()

    await completeButton!.trigger('click')

    expect(mock.currentModule.key).toBe('S')
    expect(mock.moduleStatuses.W).toBe('completed')
    expect(routerPush).toHaveBeenCalledWith('/mock-tests')
  })

  it('does not let timer reset bypass an unfinished writing mock task', async () => {
    const wrapper = mountWritingPage()
    const mock = useMockExamStore()
    const store = useWritingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    expect(store.currentPrompt.type).toBe('task1')

    await wrapper.find('[data-test="timer-reset"]').trigger('click')

    expect(store.currentPrompt.type).toBe('task1')
    expect(store.completedTasks.task1).toBeUndefined()
  })

  it('hides AI scoring actions during a timed writing mock', async () => {
    const wrapper = mountWritingPage()
    const mock = useMockExamStore()
    const store = useWritingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    store.draft1 = 'word '.repeat(150)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('[data-test="submit-draft1"]').exists()).toBe(false)
  })

  it('allows completing a timed-out mock task even when it is under word count', async () => {
    const wrapper = mountWritingPage()
    const mock = useMockExamStore()
    const store = useWritingStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    store.draft1 = 'too short'
    store.timeRemaining = 0
    await wrapper.vm.$nextTick()

    const advanceButton = wrapper.find('[data-test="advance-mock-task"]')
    expect(advanceButton.exists()).toBe(true)
    await advanceButton.trigger('click')

    expect(store.completedTasks.task1?.draft1).toBe('too short')
    expect(store.currentPrompt.type).toBe('task2')
  })
})
