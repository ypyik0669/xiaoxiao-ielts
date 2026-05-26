import type { Flashcard } from '@/types'

function dateStr(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

// 评分: 0=完全忘记, 1=模糊记得, 2=清楚记得
export function updateCard(card: Flashcard, rating: 0 | 1 | 2, reviewDate = new Date()): Flashcard {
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

  const next = addDays(reviewDate, newInterval)

  return {
    ...card,
    intervalDays: newInterval,
    easeFactor: newEaseFactor,
    nextReview: dateStr(next),
    reviewCount: card.reviewCount + 1,
  }
}

export function getDueCards(cards: Flashcard[], reviewDate = new Date()): Flashcard[] {
  const today = dateStr(reviewDate)
  return cards.filter(c => c.nextReview <= today)
}

export function getNewCards(cards: Flashcard[]): Flashcard[] {
  return cards.filter(c => c.reviewCount === 0)
}
