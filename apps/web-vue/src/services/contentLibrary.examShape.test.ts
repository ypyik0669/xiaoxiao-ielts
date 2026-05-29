import { describe, expect, it } from 'vitest'
import { listeningSections, readingPassages } from './contentLibrary'

describe('IELTS exam content shape', () => {
  it('provides ten listening questions for each IELTS listening part', () => {
    const firstFullListeningSet = [1, 2, 3, 4].map((part) =>
      listeningSections.find(section => section.sectionNumber === part),
    )

    expect(firstFullListeningSet.map(section => section?.questions.length)).toEqual([10, 10, 10, 10])
  })

  it('provides forty reading questions across three IELTS reading passages', () => {
    const firstFullReadingSet = readingPassages.slice(0, 3)

    expect(firstFullReadingSet.map(passage => passage.questions.length)).toEqual([13, 13, 14])
    expect(firstFullReadingSet.reduce((sum, passage) => sum + passage.questions.length, 0)).toBe(40)
  })
})
