import { describe, expect, it } from 'vitest'
import { buildErrorHeatmapDays, getTopErrorTags, getVisibleErrors } from './errorLogAnalytics'
import type { ErrorLog } from '@/types'

const logs: ErrorLog[] = [
  { id: '1', skill: 'W', tag: '论证展开不足', description: 'a', createdAt: '2026-05-16' },
  { id: '2', skill: 'W', tag: '论证展开不足', description: 'b', createdAt: '2026-05-16' },
  { id: '3', skill: 'S', tag: '停顿过长', description: 'c', createdAt: '2026-05-15', resolved: true },
]

describe('error log analytics', () => {
  it('filters unresolved errors by skill', () => {
    expect(getVisibleErrors(logs, '写作')).toHaveLength(2)
    expect(getVisibleErrors(logs, '全部')).toHaveLength(2)
  })

  it('counts top tags from unresolved logs by default', () => {
    expect(getTopErrorTags(logs)).toEqual([{ tag: logs[0].tag, count: 2 }])
  })

  it('can include resolved logs in top tag counts', () => {
    expect(getTopErrorTags(logs, { includeResolved: true })).toEqual([
      { tag: '论证展开不足', count: 2 },
      { tag: '停顿过长', count: 1 },
    ])
  })

  it('builds heatmap counts without adding fake variance', () => {
    expect(buildErrorHeatmapDays(logs, '2026-05-17', 3)).toEqual([
      { date: '2026-05-15', count: 1 },
      { date: '2026-05-16', count: 2 },
      { date: '2026-05-17', count: 0 },
    ])
  })
})
