// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DiagnosticPage from './diagnostic.vue'
import { getDailyContentBundle } from '@/services/contentLibrary'
import { todayIso } from '@/services/privateStudyPlan'

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

function mountDiagnosticPage() {
  setActivePinia(createPinia())
  return mount(DiagnosticPage)
}

describe('diagnostic listening flow', () => {
  it('plays listening audio and hides answer-bearing material before scoring', async () => {
    const dailyContent = getDailyContentBundle(todayIso())
    const firstAnswer = dailyContent.listening.questions[0].correctAnswer
    const transcriptOpening = dailyContent.listening.transcript.split('\n')[0]
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('开始播放')
    expect(wrapper.text()).not.toContain('查看本地听力文本')
    expect(wrapper.text()).not.toContain(transcriptOpening)
    expect(wrapper.text()).not.toContain(`-> ${firstAnswer}`)
  })

  it('hides reading synonym answer cues before scoring', async () => {
    const dailyContent = getDailyContentBundle(todayIso())
    const firstSynonym = dailyContent.reading.questions.find(question => question.synonyms[0])?.synonyms[0]
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    await wrapper.findAll('.diagnostic-step')[1].trigger('click')
    await wrapper.vm.$nextTick()

    expect(firstSynonym).toBeDefined()
    expect(wrapper.text()).not.toContain(`${firstSynonym?.original} → ${firstSynonym?.replacement}`)
  })
})
