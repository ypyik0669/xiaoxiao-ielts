import { describe, expect, it } from 'vitest'
import { isIeltsAnswerCorrect, normalizeIeltsAnswer } from './ieltsAnswer'

describe('IELTS answer normalization', () => {
  it('ignores case, punctuation, repeated spaces, and hyphen differences', () => {
    expect(normalizeIeltsAnswer('  Car-Park. ')).toBe('car park')
    expect(isIeltsAnswerCorrect('CAR  PARK', 'car-park')).toBe(true)
  })

  it('accepts simple singular and plural variants for practice review', () => {
    expect(isIeltsAnswerCorrect('ticket', 'tickets')).toBe(true)
    expect(isIeltsAnswerCorrect('tickets', 'ticket')).toBe(true)
  })

  it('accepts slash or pipe separated answer alternatives', () => {
    expect(isIeltsAnswerCorrect('parking lot', 'car park / parking lot')).toBe(true)
    expect(isIeltsAnswerCorrect('booking office', 'reception|booking office')).toBe(true)
  })

  it('does not accept unrelated answers after normalization', () => {
    expect(isIeltsAnswerCorrect('north gate', 'south gate')).toBe(false)
  })
})
