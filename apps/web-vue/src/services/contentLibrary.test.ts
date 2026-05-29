import { describe, expect, it } from 'vitest'
import {
  getLibraryStats,
  getDailyContentBundle,
  librarySourceCollections,
  pickByDate,
  pickManyByDate,
  writingPrompts,
  speakingCueSets,
  readingPassages,
  listeningSections,
  vocabularyChunks,
} from './contentLibrary'
import { listeningAnswerKeys, listeningPlaybackScripts } from '@/content/listeningObjective.local'
import { readingAnswerKeys } from '@/content/readingObjective.local'

describe('content library', () => {
  it('contains enough offline material for a four-month plan', () => {
    const stats = getLibraryStats()

    expect(stats.writingTask2).toBeGreaterThanOrEqual(120)
    expect(stats.writingTask1).toBeGreaterThanOrEqual(36)
    expect(stats.speaking).toBeGreaterThanOrEqual(180)
    expect(stats.reading).toBeGreaterThanOrEqual(48)
    expect(stats.listening).toBeGreaterThanOrEqual(48)
    expect(stats.vocabulary).toBeGreaterThanOrEqual(800)
    expect(stats.sources).toBeGreaterThanOrEqual(5)
  })

  it('keeps ids unique within each content family', () => {
    expect(new Set(writingPrompts.map(item => item.id)).size).toBe(writingPrompts.length)
    expect(new Set(speakingCueSets.map(item => item.id)).size).toBe(speakingCueSets.length)
    expect(new Set(readingPassages.map(item => item.id)).size).toBe(readingPassages.length)
    expect(new Set(listeningSections.map(item => item.id)).size).toBe(listeningSections.length)
    expect(new Set(vocabularyChunks.map(item => item.id)).size).toBe(vocabularyChunks.length)
  })

  it('uses natural Part 1 speaking prompts for concrete everyday topics', () => {
    const homeCue = speakingCueSets.find(item => item.part === 1 && item.topic === 'Home')

    expect(homeCue?.prompts).toContain('What is your home like?')
    expect(homeCue?.prompts.some(prompt => prompt.includes('think about home'))).toBe(false)
  })

  it('keeps reading passages substantial, answerable, and unique', () => {
    const contents = readingPassages.map(item => item.content)

    expect(new Set(contents).size).toBe(contents.length)
    expect(readingPassages.every(item => item.title.trim().length > 10)).toBe(true)
    expect(readingPassages.every(item => item.wordCount >= 250)).toBe(true)
    expect(readingPassages.every(item => item.questions.length >= 5)).toBe(true)
    expect(readingPassages.every(item =>
      item.questions.every(question =>
        question.question.trim().length > 20
        && question.paragraphRef >= 1
      ),
    )).toBe(true)
    expect(readingPassages.every(item => item.questions.every(question => !('correctAnswer' in question) && !('synonyms' in question)))).toBe(true)
    expect(Object.values(readingAnswerKeys).some(keys => Object.values(keys).some(question => question.correctAnswer === 'False'))).toBe(true)
    expect(readingPassages.every(item => !hasMojibake(item.title + item.content))).toBe(true)
  })

  it('keeps listening scripts realistic, answerable, and unique', () => {
    const transcripts = listeningSections.map(item => listeningPlaybackScripts[item.id])

    expect(new Set(transcripts).size).toBe(transcripts.length)
    expect(listeningSections.every(item => item.description.includes('Original IELTS-style'))).toBe(true)
    expect(transcripts.every(transcript => transcript.split(/\s+/).length >= 170)).toBe(true)
    expect(listeningSections.every(item => item.questions.length >= 5)).toBe(true)
    expect(listeningSections.every(item =>
      item.questions.every(question =>
        question.question.trim().length > 20
        && question.userAnswer === '',
      ),
    )).toBe(true)
    expect(listeningSections.every(item => item.questions.every(question => !('correctAnswer' in question) && !('synonymNote' in question)))).toBe(true)
    expect(listeningSections.every(item => !('transcript' in item))).toBe(true)
    expect(Object.values(listeningAnswerKeys).every(keys => Object.values(keys).every(question => question.correctAnswer.trim().length > 0))).toBe(true)
    expect(listeningSections.every(item => !hasMojibake(item.title + item.description + listeningPlaybackScripts[item.id]))).toBe(true)
  })

  it('selects the same daily bundle for the same date', () => {
    expect(getDailyContentBundle('2026-05-17')).toEqual(getDailyContentBundle('2026-05-17'))
  })

  it('returns a complete daily bundle with the expected content families', () => {
    const bundle = getDailyContentBundle('2026-05-17')

    expect(bundle.listening.id).toMatch(/^l-s-/)
    expect(bundle.reading.id).toMatch(/^r-p-/)
    expect(bundle.writingTask2.type).toBe('task2')
    expect(bundle.writingTask1.type).toBe('task1')
    expect(bundle.speaking.part).toBe(2)
    expect(bundle.vocabulary).toHaveLength(20)
    expect(bundle.vocabulary.every(item => item.id.startsWith('v-'))).toBe(true)
    expect(bundle.vocabulary.every(item => item.skillTags.length > 0)).toBe(true)
  })

  it('fails loudly when asked to pick from an empty content pool', () => {
    expect(() => pickByDate([], '2026-05-17', 11)).toThrow('Cannot pick daily content from an empty pool.')
    expect(() => pickManyByDate([], '2026-05-17', 20, 67)).toThrow('Cannot pick daily content from an empty pool.')
  })

  it('keeps unlicensed external sources as index-only entries', () => {
    const unlicensed = librarySourceCollections.filter(source => source.license === '未声明')
    expect(unlicensed.length).toBeGreaterThan(0)
    expect(unlicensed.every(source => source.usage !== '已吸收结构')).toBe(true)
  })
})

function hasMojibake(value: string) {
  const mojibakeFragments = [
    '\u00c3',
    '\u00c2',
    '\u00e5\u00a1',
    '\u00e6\u0153',
    '\u00e7\u00a9',
  ]
  return mojibakeFragments.some(fragment => value.includes(fragment))
}
