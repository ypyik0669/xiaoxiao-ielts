import { daysBetween } from '@/services/privateStudyPlan'

export interface PuzzleRound {
  id: string
  prompt: string
  tiles: string[]
  answer: string[]
}

const rounds = [
  {
    prompt: '把句子排成自然的 IELTS 口语回答开头。',
    answer: ['I', 'would', 'say', 'it', 'depends'],
  },
  {
    prompt: '把 Task 2 论证链排正确。',
    answer: ['reason', 'example', 'result', 'link'],
  },
  {
    prompt: '把复盘动作排成正确顺序。',
    answer: ['notice', 'fix', 'repeat', 'record'],
  },
]

export function createPuzzleRound(missedDate: string): PuzzleRound {
  const index = Math.abs(hashString(missedDate)) % rounds.length
  const base = rounds[index]
  return {
    id: `${missedDate}-${index}`,
    prompt: base.prompt,
    answer: [...base.answer],
    tiles: shuffleDeterministic(base.answer, missedDate),
  }
}

export function isPuzzleSolved(round: PuzzleRound, selected: string[]) {
  return round.answer.length === selected.length
    && round.answer.every((tile, index) => selected[index] === tile)
}

export function canRepairMissedDate(missedDate: string, today: string) {
  return daysBetween(missedDate, today) === 1
}

function shuffleDeterministic(values: string[], seed: string) {
  const result = [...values]
  let state = Math.abs(hashString(seed))
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0
    const swapIndex = state % (index + 1)
    const current = result[index]
    result[index] = result[swapIndex]
    result[swapIndex] = current
  }
  return result
}

function hashString(value: string) {
  return value.split('').reduce((hash, char) => {
    return ((hash << 5) - hash + char.charCodeAt(0)) | 0
  }, 0)
}
