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
