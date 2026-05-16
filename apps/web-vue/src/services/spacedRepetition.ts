import type { Flashcard } from '@/types'

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 评分: 0=完全忘记, 1=模糊记得, 2=清楚记得
export function updateCard(card: Flashcard, rating: 0 | 1 | 2): Flashcard {
  let newInterval: number
  let newEaseFactor = card.easeFactor

  if (rating === 0) {
    newInterval = 1
    newEaseFactor = Math.max(1.3, card.easeFactor - 0.2)
  } else if (rating === 1) {
    newInterval = card.intervalDays
    newEaseFactor = Math.max(1.3, card.easeFactor - 0.15)
  } else {
    if (card.reviewCount === 0) newInterval = 1
    else if (card.reviewCount === 1) newInterval = 3
    else newInterval = Math.round(card.intervalDays * card.easeFactor)
    newEaseFactor = card.easeFactor + 0.1
  }

  const next = new Date()
  next.setDate(next.getDate() + newInterval)

  return {
    ...card,
    intervalDays: newInterval,
    easeFactor: newEaseFactor,
    nextReview: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`,
    reviewCount: card.reviewCount + 1,
  }
}

export function getDueCards(cards: Flashcard[]): Flashcard[] {
  const today = todayStr()
  return cards.filter(c => c.nextReview <= today)
}

export function getNewCards(cards: Flashcard[]): Flashcard[] {
  return cards.filter(c => c.reviewCount === 0)
}
