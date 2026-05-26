import { describe, expect, it } from 'vitest'
import {
  nextRewardMilestone,
  rewardForStreakDay,
  rewardMilestones,
} from './rewardMilestones'

describe('reward milestone rules', () => {
  it('uses 10 yuan rewards for the first 5-day milestones', () => {
    expect(rewardForStreakDay(5)).toEqual({ day: 5, amountYuan: 10 })
    expect(rewardForStreakDay(10)).toEqual({ day: 10, amountYuan: 10 })
    expect(rewardForStreakDay(15)).toEqual({ day: 15, amountYuan: 10 })
  })

  it('steps up rewards after day 15 and doubles every 15 days after day 30', () => {
    expect(rewardForStreakDay(20)).toEqual({ day: 20, amountYuan: 50 })
    expect(rewardForStreakDay(30)).toEqual({ day: 30, amountYuan: 100 })
    expect(rewardForStreakDay(45)).toEqual({ day: 45, amountYuan: 200 })
    expect(rewardForStreakDay(60)).toEqual({ day: 60, amountYuan: 400 })
  })

  it('does not offer rewards on non-milestone days', () => {
    expect(rewardForStreakDay(4)).toBeNull()
    expect(rewardForStreakDay(25)).toBeNull()
  })

  it('finds the next unclaimed reward that still requires today tasks to be complete', () => {
    const next = nextRewardMilestone({
      currentStreak: 20,
      completedAllTasksToday: false,
      claimedDays: [5, 10, 15],
    })

    expect(next).toEqual({
      day: 20,
      amountYuan: 50,
      claimable: false,
      requirement: '完成今日所有任务后可领取',
    })
  })

  it('lists upcoming milestones for profile and dashboard display', () => {
    expect(rewardMilestones(30, [5, 10]).slice(0, 4)).toEqual([
      { day: 5, amountYuan: 10, claimed: true, reached: true },
      { day: 10, amountYuan: 10, claimed: true, reached: true },
      { day: 15, amountYuan: 10, claimed: false, reached: true },
      { day: 20, amountYuan: 50, claimed: false, reached: true },
    ])
  })
})
