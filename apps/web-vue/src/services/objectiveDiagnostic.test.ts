import { describe, expect, it } from 'vitest'
import { scoreObjectiveAnswers } from './objectiveDiagnostic'

describe('objective diagnostic scoring', () => {
  it('uses IELTS answer normalization for diagnostic listening and reading answers', () => {
    const result = scoreObjectiveAnswers([
      { id: 1, correctAnswer: '18 June' },
      { id: 2, correctAnswer: 'calibrated thermometer' },
      { id: 3, correctAnswer: '3' },
    ], {
      1: '18 june.',
      2: 'calibrated thermometers',
      3: 'three',
    })

    expect(result).toEqual({ correct: 3, total: 3 })
  })
})
