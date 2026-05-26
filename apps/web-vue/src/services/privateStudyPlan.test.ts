import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PRIVATE_PROFILE,
  IELTS_BAND_OPTIONS,
  formatProfileSummary,
  generateDailyTasks,
  getCurrentPlanWeek,
  mergeTaskProgress,
  todayIso,
} from './privateStudyPlan'

describe('private study plan', () => {
  it('uses the private IELTS goal as the default profile', () => {
    expect(DEFAULT_PRIVATE_PROFILE.currentBand).toBe(5.25)
    expect(DEFAULT_PRIVATE_PROFILE.targetBand).toBe(6.75)
    expect(DEFAULT_PRIVATE_PROFILE.examDate).toBe('2026-08-01')
    expect(DEFAULT_PRIVATE_PROFILE.weakSkills).toEqual(['L', 'R', 'W', 'S'])
  })

  it('generates a balanced daily plan across all four IELTS skills', () => {
    const tasks = generateDailyTasks(DEFAULT_PRIVATE_PROFILE, '2026-05-18')

    expect(tasks).toHaveLength(6)
    expect(tasks.map((task) => task.skill)).toEqual(['L', 'R', 'W', 'W', 'S', 'vocab'])
    expect(tasks.every((task) => task.done === false)).toBe(true)
    expect(tasks.every((task) => task.id > 0)).toBe(true)
  })

  it('keeps completed task state for the same day', () => {
    const tasks = generateDailyTasks(DEFAULT_PRIVATE_PROFILE, '2026-05-18')
    const merged = mergeTaskProgress(tasks, { date: '2026-05-18', doneTaskIds: [tasks[1].id] })

    expect(merged[1].done).toBe(true)
    expect(merged[0].done).toBe(false)
  })

  it('does not reuse completed state on a different day', () => {
    const tasks = generateDailyTasks(DEFAULT_PRIVATE_PROFILE, '2026-05-19')
    const merged = mergeTaskProgress(tasks, { date: '2026-05-18', doneTaskIds: [tasks[1].id] })

    expect(merged.every((task) => task.done === false)).toBe(true)
  })

  it('maps the exam window to a ten week plan', () => {
    expect(getCurrentPlanWeek('2026-05-18', '2026-08-01')).toBe(1)
    expect(getCurrentPlanWeek('2026-07-01', '2026-08-01')).toBe(6)
    expect(getCurrentPlanWeek('2026-08-02', '2026-08-01')).toBe(10)
  })

  it('formats dates using local calendar days', () => {
    expect(todayIso(new Date('2026-05-18T12:00:00'))).toBe('2026-05-18')
  })

  it('formats profile summary from real profile values', () => {
    expect(formatProfileSummary({
      ...DEFAULT_PRIVATE_PROFILE,
      learnerName: '她',
      currentBand: 5.25,
      targetBand: 6.75,
      examDate: '2026-08-01',
    })).toBe('按她当前 5.25、目标 6.75、2026-08-01 考试来生成每天任务。')
  })

  it('offers the full IELTS quarter-band range used by the private profile', () => {
    expect(IELTS_BAND_OPTIONS[0]).toBe(0)
    expect(IELTS_BAND_OPTIONS).toContain(5.25)
    expect(IELTS_BAND_OPTIONS).toContain(6.75)
    expect(IELTS_BAND_OPTIONS.at(-1)).toBe(9)
  })
})
