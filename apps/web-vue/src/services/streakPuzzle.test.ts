import { describe, expect, it } from 'vitest'
import {
  canRepairMissedDate,
  createPuzzleRound,
  isPuzzleSolved,
} from './streakPuzzle'

describe('streak repair puzzle', () => {
  it('creates deterministic puzzle rounds for the same missed date', () => {
    expect(createPuzzleRound('2026-05-25')).toEqual(createPuzzleRound('2026-05-25'))
  })

  it('accepts the correct tile order and rejects a shuffled answer', () => {
    const round = createPuzzleRound('2026-05-25')

    expect(isPuzzleSolved(round, round.answer)).toBe(true)
    expect(isPuzzleSolved(round, [...round.answer].reverse())).toBe(false)
  })

  it('allows repairing yesterday but not today or a date older than one missed day', () => {
    expect(canRepairMissedDate('2026-05-25', '2026-05-26')).toBe(true)
    expect(canRepairMissedDate('2026-05-26', '2026-05-26')).toBe(false)
    expect(canRepairMissedDate('2026-05-24', '2026-05-26')).toBe(false)
  })
})
