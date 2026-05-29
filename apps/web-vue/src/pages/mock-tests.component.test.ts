// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import MockTestsPage from './mock-tests.vue'
import { useMockExamStore } from '@/stores/mockExam'
import { useAuthStore } from '@/stores/supabase-auth'
import { saveMockResult } from '@/services/dataService'

const routerPush = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}))

vi.mock('@/services/dataService', () => ({
  fetchMockResults: vi.fn().mockResolvedValue([]),
  fetchLearningStats: vi.fn().mockResolvedValue({
    totalXP: 0,
    currentStreak: 0,
    bestStreak: 0,
    draft2Count: 0,
    retakeCount: 0,
    flashcardReviewCount: 0,
    errorLogCount: 0,
    mockTestCount: 0,
    earnedBadgeIds: [],
    lastStudyDate: '2026-05-29',
    recoveryCards: 0,
    weeklyMockCompleted: false,
    claimedRewardDays: [],
    repairedDates: [],
  }),
  saveMockResult: vi.fn().mockResolvedValue('mock-result-1'),
}))

function mountMockTestsPage() {
  setActivePinia(createPinia())
  routerPush.mockReset()
  return mount(MockTestsPage)
}

describe('mock tests page IELTS flow', () => {
  it('starts a full mock exam and routes into listening first', async () => {
    const wrapper = mountMockTestsPage()
    const mock = useMockExamStore()

    await wrapper.get('header .btn').trigger('click')
    expect(mock.status).toBe('running')
    expect(mock.currentModule.key).toBe('L')
    expect(wrapper.text()).toContain('Listening')
    expect(wrapper.text()).not.toContain('标记当前分项完成')

    expect(routerPush).toHaveBeenCalledWith('/listening')
  })

  it('shows score entry only after all modules are marked complete', async () => {
    const wrapper = mountMockTestsPage()
    const mock = useMockExamStore()

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()

    expect(mock.status).toBe('score-entry')
    expect(wrapper.text()).toContain('录入成绩')
    expect(wrapper.find('form.score-form').exists()).toBe(true)
  })

  it('guards against duplicate result saves from repeated submits', async () => {
    let resolveSave!: (id: string) => void
    vi.mocked(saveMockResult).mockReturnValue(new Promise(resolve => {
      resolveSave = resolve
    }))
    const wrapper = mountMockTestsPage()
    const mock = useMockExamStore()
    const auth = useAuthStore()
    auth.user = { id: 'user-1' } as typeof auth.user

    mock.startMock()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    mock.completeCurrentModule()
    await wrapper.vm.$nextTick()

    const inputs = wrapper.findAll('input[type="number"]')
    await inputs[0].setValue('7')
    await inputs[1].setValue('7')
    await inputs[2].setValue('6.5')
    await inputs[3].setValue('6.5')

    void wrapper.find('form.score-form').trigger('submit')
    await wrapper.vm.$nextTick()
    await wrapper.find('form.score-form').trigger('submit')

    expect(saveMockResult).toHaveBeenCalledTimes(1)
    resolveSave('mock-result-1')
    await flushPromises()
    expect(mock.status).toBe('submitted')
  })
})
