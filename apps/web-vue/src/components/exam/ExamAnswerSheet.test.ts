// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ExamAnswerSheet from './ExamAnswerSheet.vue'

describe('ExamAnswerSheet', () => {
  it('shows unanswered warning and still allows confirmed submit', async () => {
    const wrapper = mount(ExamAnswerSheet, {
      props: {
        questions: [
          { id: 1, answered: true },
          { id: 2, answered: false },
        ],
      },
    })

    expect(wrapper.text()).toContain('1 unanswered')

    await wrapper.findAll('.sheet-actions .btn')[1].trigger('click')
    expect(wrapper.text()).toContain('还有 1 题未填写')

    await wrapper.findAll('.modal-actions .btn')[1].trigger('click')
    expect(wrapper.emitted('submit')).toHaveLength(1)
  })

  it('emits jump when a review item is selected', async () => {
    const wrapper = mount(ExamAnswerSheet, {
      props: {
        questions: [
          { id: 'Q1', answered: true },
          { id: 'Q2', answered: false },
        ],
      },
    })

    await wrapper.findAll('.sheet-actions .btn')[0].trigger('click')
    await wrapper.findAll('.review-list button')[1].trigger('click')

    expect(wrapper.emitted('jump')?.[0]).toEqual(['Q2'])
  })
})
