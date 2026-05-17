import { writingPrompts } from '@/content/writing'
import { speakingCueSets } from '@/content/speaking'
import { readingPassages } from '@/content/reading'
import { listeningSections } from '@/content/listening'
import { vocabularyChunks } from '@/content/vocabulary'

export {
  writingPrompts,
  speakingCueSets,
  readingPassages,
  listeningSections,
  vocabularyChunks,
}

export function getLibraryStats() {
  return {
    writingTask1: writingPrompts.filter(item => item.type === 'task1').length,
    writingTask2: writingPrompts.filter(item => item.type === 'task2').length,
    speaking: speakingCueSets.length,
    reading: readingPassages.length,
    listening: listeningSections.length,
    vocabulary: vocabularyChunks.length,
  }
}

export function getDailyContentBundle(date: string) {
  return {
    listening: pickByDate(listeningSections, date, 11),
    reading: pickByDate(readingPassages, date, 23),
    writingTask2: pickByDate(writingPrompts.filter(item => item.type === 'task2'), date, 37),
    writingTask1: pickByDate(writingPrompts.filter(item => item.type === 'task1'), date, 41),
    speaking: pickByDate(speakingCueSets.filter(item => item.part === 2), date, 53),
    vocabulary: pickManyByDate(vocabularyChunks, date, 20, 67),
  }
}

export function pickByDate<T>(items: T[], date: string, salt: number): T {
  return items[seed(date, salt) % items.length]
}

export function pickManyByDate<T>(items: T[], date: string, count: number, salt: number): T[] {
  const start = seed(date, salt) % items.length
  return Array.from({ length: count }, (_, index) => items[(start + index) % items.length])
}

function seed(date: string, salt: number) {
  return [...date].reduce((total, char) => total + char.charCodeAt(0), salt)
}
