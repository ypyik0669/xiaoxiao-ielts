import type { SkillKey, Task } from '@/types'
import { getDailyContentBundle } from '@/services/contentLibrary'

export interface PrivateStudyProfile {
  learnerName: string
  currentBand: number
  targetBand: number
  examDate: string
  daytimeBlock: string
  eveningBlock: string
  sleepTime: string
  weakSkills: SkillKey[]
}

export interface DailyTaskProgress {
  date: string
  doneTaskIds: number[]
  updatedAt?: string
}

export const PRIVATE_PROFILE_STORAGE_KEY = 'xiaoxiao-ielts-private-profile'
export const DAILY_PROGRESS_STORAGE_KEY = 'xiaoxiao-ielts-daily-progress'
export const LEGACY_PRIVATE_PROFILE_STORAGE_KEY = ['ielts', 'band' + 'boost', 'private-profile'].join('-')
export const LEGACY_DAILY_PROGRESS_STORAGE_KEY = ['ielts', 'band' + 'boost', 'daily-progress'].join('-')
export const IELTS_BAND_OPTIONS = Array.from({ length: 37 }, (_, index) => index * 0.25)

export const DEFAULT_PRIVATE_PROFILE: PrivateStudyProfile = {
  learnerName: '她',
  currentBand: 5.25,
  targetBand: 6.75,
  examDate: '2026-08-01',
  daytimeBlock: '09:00-18:30',
  eveningBlock: '21:00-22:45',
  sleepTime: '23:00',
  weakSkills: ['L', 'R', 'W', 'S'],
}

const DAY_MS = 24 * 60 * 60 * 1000

export function todayIso(date = new Date()): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().split('T')[0]
}

export function formatProfileSummary(profile: PrivateStudyProfile): string {
  return `按${profile.learnerName}当前 ${formatBand(profile.currentBand)}、目标 ${formatBand(profile.targetBand)}、${profile.examDate} 考试来生成每天任务。`
}

export function normalizeProfile(profile: Partial<PrivateStudyProfile>): PrivateStudyProfile {
  return {
    ...DEFAULT_PRIVATE_PROFILE,
    ...profile,
    currentBand: Number(profile.currentBand ?? DEFAULT_PRIVATE_PROFILE.currentBand),
    targetBand: Number(profile.targetBand ?? DEFAULT_PRIVATE_PROFILE.targetBand),
    weakSkills: profile.weakSkills?.length ? profile.weakSkills : DEFAULT_PRIVATE_PROFILE.weakSkills,
  }
}

export function generateDailyTasks(profile: PrivateStudyProfile, date: string): Task[] {
  const daySeed = Number(date.replaceAll('-', ''))
  const [dayStart] = profile.daytimeBlock.split('-')
  const [nightStart] = profile.eveningBlock.split('-')
  const dailyContent = getDailyContentBundle(date)
  const taskSpecs: Omit<Task, 'done'>[] = [
    {
      id: daySeed * 10 + 1,
      skill: 'L',
      title: `${dayStart} 听力精听 + 跟读影子练习`,
      duration: '60 分钟',
      minutes: 60,
      route: '/listening',
      contentId: dailyContent.listening.id,
    },
    {
      id: daySeed * 10 + 2,
      skill: 'R',
      title: '阅读 Passage 计时 + 同义替换复盘',
      duration: '60 分钟',
      minutes: 60,
      route: '/reading',
      contentId: dailyContent.reading.id,
    },
    {
      id: daySeed * 10 + 3,
      skill: 'W',
      title: '写作 Task 2 一稿',
      duration: '40 分钟',
      minutes: 40,
      route: '/writing',
      contentId: dailyContent.writingTask2.id,
    },
    {
      id: daySeed * 10 + 4,
      skill: 'W',
      title: '写作二稿重写 + 错误日志',
      duration: '25 分钟',
      minutes: 25,
      route: '/writing',
      contentId: dailyContent.writingTask1.id,
    },
    {
      id: daySeed * 10 + 5,
      skill: 'S',
      title: '口语 Part 2/3 录音复训',
      duration: '30 分钟',
      minutes: 30,
      route: '/speaking',
      contentId: dailyContent.speaking.id,
    },
    {
      id: daySeed * 10 + 6,
      skill: 'vocab',
      title: `${nightStart} 睡前词块闪卡 + 错题回看`,
      duration: '45 分钟',
      minutes: 45,
      route: '/flashcards',
      contentId: dailyContent.vocabulary[0].id,
    },
  ]

  return taskSpecs.map((task) => ({ ...task, done: false }))
}

export function mergeTaskProgress(tasks: Task[], progress: DailyTaskProgress): Task[] {
  const today = taskDate(tasks)
  if (today !== progress.date) return tasks
  const done = new Set(progress.doneTaskIds)
  return tasks.map((task) => ({ ...task, done: done.has(task.id) }))
}

export function getCurrentPlanWeek(today: string, examDate: string): number {
  const current = parseDate(today).getTime()
  const exam = parseDate(examDate).getTime()
  const planStart = exam - 10 * 7 * DAY_MS

  if (current <= planStart) return 1
  if (current >= exam) return 10

  return clamp(Math.floor((current - planStart) / (7 * DAY_MS)) + 1, 1, 10)
}

export function daysBetween(start: string, end: string): number {
  return Math.ceil((parseDate(end).getTime() - parseDate(start).getTime()) / DAY_MS)
}

function taskDate(tasks: Task[]): string {
  const first = tasks[0]
  if (!first) return ''
  const raw = String(Math.floor(first.id / 10))
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
}

function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00`)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function formatBand(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : String(value)
}
