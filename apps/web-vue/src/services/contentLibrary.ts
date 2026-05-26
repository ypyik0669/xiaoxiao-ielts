import { writingPrompts } from '@/content/writing'
import { speakingCueSets } from '@/content/speaking'
import { readingPassages } from '@/content/reading'
import { listeningSections } from '@/content/listening'
import { vocabularyChunks } from '@/content/vocabulary'

export interface LibrarySourceCollection {
  id: string
  title: string
  url: string
  type: '题库索引' | '评分提示' | '教学技能' | '评分参考'
  license: 'MIT' | '未声明'
  usage: '已吸收结构' | '仅作为来源索引' | '参考评分思路'
  note: string
}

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
    sources: librarySourceCollections.length,
  }
}

export const librarySourceCollections: LibrarySourceCollection[] = [
  {
    id: 'zeeklog-ielts',
    title: 'zeeklog IELTS 资源索引',
    url: 'https://zeeklog.github.io/IELTS/',
    type: '题库索引',
    license: '未声明',
    usage: '仅作为来源索引',
    note: '包含剑桥雅思 PDF/音频索引；因未声明 license，不直接内置原文、PDF 或音频。',
  },
  {
    id: 'baixuanli-ielts-prompt',
    title: 'IELTS-Prompt 写作/口语提示词',
    url: 'https://github.com/BaixuanLi/IELTS-Prompt',
    type: '评分提示',
    license: '未声明',
    usage: '参考评分思路',
    note: '用于对照评分输出结构，不复制原提示词正文。',
  },
  {
    id: 'yanzhanlin-ielts-claude-skills',
    title: 'IELTS Claude Skills',
    url: 'https://github.com/YANZHANLIN/ielts-claude-skills',
    type: '教学技能',
    license: 'MIT',
    usage: '已吸收结构',
    note: '吸收四维评分、错题复盘和二稿优先级的结构化思路。',
  },
  {
    id: 'cooolink-ai-en-teacher',
    title: 'AI English Teacher IELTS Tutor',
    url: 'https://github.com/cooolink/ai-en-teacher',
    type: '教学技能',
    license: 'MIT',
    usage: '已吸收结构',
    note: '吸收成人学习者、可执行反馈和学习计划的教练式结构。',
  },
  {
    id: 'pte-crx',
    title: 'PTE Sub-Scores Breakdown',
    url: 'https://github.com/Gaohaoyang/pte-crx',
    type: '评分参考',
    license: '未声明',
    usage: '参考评分思路',
    note: '只参考分项拆解的产品思路，不复用代码。',
  },
]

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
  assertContentPool(items)
  return items[seed(date, salt) % items.length]
}

export function pickManyByDate<T>(items: T[], date: string, count: number, salt: number): T[] {
  assertContentPool(items)
  const start = seed(date, salt) % items.length
  return Array.from({ length: count }, (_, index) => items[(start + index) % items.length])
}

function assertContentPool<T>(items: T[]): asserts items is [T, ...T[]] {
  if (items.length === 0) {
    throw new Error('Cannot pick daily content from an empty pool.')
  }
}

function seed(date: string, salt: number) {
  return [...date].reduce((total, char) => total + char.charCodeAt(0), salt)
}
