// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import PassageViewer from './PassageViewer.vue'

describe('PassageViewer', () => {
  it('shows only paragraph opening sentences during skim mode', () => {
    const wrapper = mount(PassageViewer, {
      props: {
        title: 'Skim Test',
        wordCount: 24,
        formattedTime: '01:30',
        isSkimMode: true,
        content: 'First sentence. Hidden detail should not show.\n\nSecond opening. Another hidden detail.',
      },
    })

    expect(wrapper.text()).toContain('First sentence.')
    expect(wrapper.text()).toContain('Second opening.')
    expect(wrapper.text()).not.toContain('Hidden detail should not show.')
    expect(wrapper.text()).not.toContain('Another hidden detail.')
  })

  it('shows complete passage text outside skim mode', () => {
    const wrapper = mount(PassageViewer, {
      props: {
        title: 'Reading Test',
        wordCount: 12,
        formattedTime: '20:00',
        isSkimMode: false,
        content: 'First sentence. Full detail remains visible.',
      },
    })

    expect(wrapper.text()).toContain('Full detail remains visible.')
  })
})
