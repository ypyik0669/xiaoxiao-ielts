// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ReadingPage from './reading.vue'
import { useMockExamStore } from '@/stores/mockExam'
import { useReadingStore } from '@/stores/reading'

const routerPush = vi.hoisted(() => vi.fn())

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}))

function mountReadingPage() {
  setActivePinia(createPinia())
  localStorage.clear()
  routerPush.mockClear()
  return mount(ReadingPage)
}

describe('reading page mode setup', () => {
  beforeEach(() => {
    routerPush.mockClear()
  })

  it('can start a full mock reading session from the mode dialog', async () => {
    const wrapper = mountReadingPage()

    await wrapper.get('header .btn-secondary').trigger('click')
    await wrapper.findAll('.mode-tabs button')[1].trigger('click')
    await wrapper.find('.mode-actions .btn').trigger('click')

    expect(wrapper.text()).toContain('模拟考试 · Full Reading')
    expect(wrapper.text()).toContain('60 分钟阅读')
    expect(wrapper.text()).toContain('40 total in session')
    expect(wrapper.text()).not.toContain('略读模式')
  })

  it('shows a 40-question answer sheet in full mock reading mode', async () => {
    const wrapper = mountReadingPage()
    const mock = useMockExamStore()
    const store = useReadingStore()

    mock.startMock()
    mock.completeCurrentModule()
    store.startReading()
    await wrapper.vm.$nextTick()

    expect(wrapper.findAll('header button').map(button => button.text())).not.toContain('选择模式')
    expect(wrapper.text()).toContain('40 unanswered')
    expect(wrapper.findAll('.question-grid .question-dot')).toHaveLength(40)
    expect(wrapper.text()).toContain('40 total in session')
  })

  it('shows review submit flow for incomplete reading answers', async () => {
    const wrapper = mountReadingPage()
    const store = useReadingStore()

    store.startReading()
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('阅读答题卡')
    expect(wrapper.text()).toContain('13 unanswered')

    await wrapper.findAll('.sheet-actions .btn')[1].trigger('click')
    expect(wrapper.text()).toContain('还有 13 题未填写')
  })

  it('returns to the mock exam shell after submitting the full reading module', async () => {
    const wrapper = mountReadingPage()
    const mock = useMockExamStore()
    const store = useReadingStore()

    mock.startMock()
    mock.completeCurrentModule()
    store.startReading()
    store.submitAnswers()
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).not.toContain('正确：')
    for (let index = 0; index < 2; index += 1) {
      const advanceButton = wrapper.findAll('button').find(button => button.text() === '完成当前 Passage，进入下一篇')
      expect(advanceButton).toBeDefined()
      await advanceButton!.trigger('click')
      store.submitAnswers()
      await wrapper.vm.$nextTick()
    }

    const completeButton = wrapper.findAll('button').find(button => button.text() === '完成阅读，返回模考')
    expect(completeButton).toBeDefined()
    await completeButton!.trigger('click')

    expect(mock.currentModule.key).toBe('W')
    expect(mock.moduleStatuses.R).toBe('completed')
    expect(routerPush).toHaveBeenCalledWith('/mock-tests')
  })
})
