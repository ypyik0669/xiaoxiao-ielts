import type { ErrorLog, SkillKey } from '@/types'

const FILTER_SKILLS: Record<string, SkillKey> = {
  听力: 'L',
  阅读: 'R',
  写作: 'W',
  口语: 'S',
}

export function getVisibleErrors(logs: ErrorLog[], filter: string) {
  const unresolved = logs.filter((log) => !log.resolved)
  if (filter === '全部') return unresolved

  const skill = FILTER_SKILLS[filter]
  return skill ? unresolved.filter((log) => log.skill === skill) : unresolved
}

export interface TopErrorTagsOptions {
  includeResolved?: boolean
}

export function getTopErrorTags(logs: ErrorLog[], options: TopErrorTagsOptions = {}) {
  const counts = new Map<string, number>()
  const scopedLogs = options.includeResolved ? logs : logs.filter((log) => !log.resolved)

  scopedLogs.forEach((log) => {
    counts.set(log.tag, (counts.get(log.tag) || 0) + 1)
  })

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 5)
}

export function buildErrorHeatmapDays(logs: ErrorLog[], today: string, days: number) {
  const counts = new Map<string, number>()
  logs.forEach((log) => {
    counts.set(log.createdAt, (counts.get(log.createdAt) || 0) + 1)
  })

  const [year, month, day] = today.split('-').map(Number)
  const end = new Date(Date.UTC(year, month - 1, day))
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(end)
    date.setUTCDate(end.getUTCDate() - (days - index - 1))
    const iso = date.toISOString().split('T')[0]
    return {
      date: iso,
      count: counts.get(iso) || 0,
    }
  })
}
