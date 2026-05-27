// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { RubricResult } from '@/types'
import WritingRubricPanel from './WritingRubricPanel.vue'

describe('WritingRubricPanel', () => {
  it('shows draft-to-draft comparison when a second draft has been rescored', () => {
    const wrapper = mount(WritingRubricPanel, {
      props: {
        rubric: makeRubricResult(),
      },
    })

    expect(wrapper.text()).toContain('二稿对比')
    expect(wrapper.text()).toContain('确实进步')
    expect(wrapper.text()).toContain('Task response improved from 6.0 to 7.0.')
    expect(wrapper.text()).toContain('+1.0')
  })
})

function makeRubricResult(): RubricResult {
  return {
    TR: makeDimension(7),
    CC: makeDimension(7),
    LR: makeDimension(7),
    GRA: makeDimension(7),
    predictedScore: 7,
    topPriority: 'Add one concrete example.',
    provider: 'deepseek',
    model: 'deepseek-v4-pro',
    source: 'ai',
    revisionComparison: {
      direction: 'improved',
      summary: '确实进步：二稿论证更完整。',
      scoreDelta: 1,
      changedCriteria: [
        { key: 'TR', before: 6, after: 7, comment: 'Task response improved from 6.0 to 7.0.' },
      ],
      nextAction: 'Keep the clearer thesis and add one specific example.',
    },
  }
}

function makeDimension(score: number) {
  return {
    score,
    tags: ['clear'],
    suggestion: 'Keep this direction.',
  }
}
