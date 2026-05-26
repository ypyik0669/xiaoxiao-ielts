import { describe, expect, it } from 'vitest'
import { getDueCards, getNewCards, updateCard } from './spacedRepetition'
import type { Flashcard } from '@/types'

const reviewDate = new Date(2026, 4, 17)

function makeCard(overrides: Partial<Flashcard> = {}): Flashcard {
  return {
    id: 'card-1',
    front: 'front',
    back: 'back',
    skillTags: ['W'],
    example: 'example',
    reviewMode: 'cloze',
    nextReview: '2026-05-17',
    intervalDays: 1,
    easeFactor: 2.5,
    reviewCount: 0,
    ...overrides,
  }
}

describe('spaced repetition', () => {
  it('resets the interval and lowers ease when a card is forgotten', () => {
    const updated = updateCard(makeCard({ intervalDays: 7, easeFactor: 1.4, reviewCount: 4 }), 0, reviewDate)

    expect(updated.intervalDays).toBe(1)
    expect(updated.easeFactor).toBe(1.3)
    expect(updated.nextReview).toBe('2026-05-18')
    expect(updated.reviewCount).toBe(5)
  })

  it('keeps the interval and lowers ease when recall is fuzzy', () => {
    const updated = updateCard(makeCard({ intervalDays: 4, easeFactor: 2.5, reviewCount: 2 }), 1, reviewDate)

    expect(updated.intervalDays).toBe(4)
    expect(updated.easeFactor).toBeCloseTo(2.35)
    expect(updated.nextReview).toBe('2026-05-21')
    expect(updated.reviewCount).toBe(3)
  })

  it('schedules clear recall across first, second, and later reviews', () => {
    const firstReview = updateCard(makeCard({ reviewCount: 0, intervalDays: 0 }), 2, reviewDate)
    const secondReview = updateCard(makeCard({ reviewCount: 1, intervalDays: 1 }), 2, reviewDate)
    const laterReview = updateCard(makeCard({ reviewCount: 4, intervalDays: 5, easeFactor: 2.4 }), 2, reviewDate)

    expect(firstReview.intervalDays).toBe(1)
    expect(firstReview.nextReview).toBe('2026-05-18')
    expect(firstReview.easeFactor).toBeCloseTo(2.6)

    expect(secondReview.intervalDays).toBe(3)
    expect(secondReview.nextReview).toBe('2026-05-20')
    expect(secondReview.easeFactor).toBeCloseTo(2.6)

    expect(laterReview.intervalDays).toBe(12)
    expect(laterReview.nextReview).toBe('2026-05-29')
    expect(laterReview.easeFactor).toBeCloseTo(2.5)
  })

  it('returns cards due on or before the supplied review date', () => {
    const cards = [
      makeCard({ id: 'past', nextReview: '2026-05-16' }),
      makeCard({ id: 'today', nextReview: '2026-05-17' }),
      makeCard({ id: 'future', nextReview: '2026-05-18' }),
    ]

    expect(getDueCards(cards, reviewDate).map(card => card.id)).toEqual(['past', 'today'])
  })

  it('returns only cards that have never been reviewed', () => {
    const cards = [
      makeCard({ id: 'new-due', reviewCount: 0, nextReview: '2026-05-17' }),
      makeCard({ id: 'new-future', reviewCount: 0, nextReview: '2026-05-20' }),
      makeCard({ id: 'reviewed', reviewCount: 1, nextReview: '2026-05-17' }),
    ]

    expect(getNewCards(cards).map(card => card.id)).toEqual(['new-due', 'new-future'])
  })
})
