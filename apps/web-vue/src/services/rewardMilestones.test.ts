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

  it('pays 50 yuan every 5 days from day 20, then doubles each 15-day block', () => {
    expect(rewardForStreakDay(20)).toEqual({ day: 20, amountYuan: 50 })
    expect(rewardForStreakDay(25)).toEqual({ day: 25, amountYuan: 50 })
    expect(rewardForStreakDay(30)).toEqual({ day: 30, amountYuan: 50 })
    expect(rewardForStreakDay(35)).toEqual({ day: 35, amountYuan: 100 })
    expect(rewardForStreakDay(40)).toEqual({ day: 40, amountYuan: 100 })
    expect(rewardForStreakDay(45)).toEqual({ day: 45, amountYuan: 100 })
    expect(rewardForStreakDay(50)).toEqual({ day: 50, amountYuan: 200 })
    expect(rewardForStreakDay(60)).toEqual({ day: 60, amountYuan: 200 })
    expect(rewardForStreakDay(180)).toEqual({ day: 180, amountYuan: 51200 })
  })

  it('does not offer rewards on non-milestone days', () => {
    expect(rewardForStreakDay(4)).toBeNull()
    expect(rewardForStreakDay(181)).toBeNull()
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
    const milestones = rewardMilestones(30, [5, 10])

    expect(milestones.slice(0, 6)).toEqual([
      { day: 5, amountYuan: 10, claimed: true, reached: true },
      { day: 10, amountYuan: 10, claimed: true, reached: true },
      { day: 15, amountYuan: 10, claimed: false, reached: true },
      { day: 20, amountYuan: 50, claimed: false, reached: true },
      { day: 25, amountYuan: 50, claimed: false, reached: true },
      { day: 30, amountYuan: 50, claimed: false, reached: true },
    ])
    expect(milestones).toHaveLength(36)
    expect(milestones.at(-1)).toEqual({ day: 180, amountYuan: 51200, claimed: false, reached: false })
  })
})
