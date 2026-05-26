export interface RewardMilestone {
  day: number
  amountYuan: number
}

export interface RewardMilestoneState extends RewardMilestone {
  reached: boolean
  claimed: boolean
}

export interface NextRewardInput {
  currentStreak: number
  completedAllTasksToday: boolean
  claimedDays: number[]
}

export interface NextRewardMilestone extends RewardMilestone {
  claimable: boolean
  requirement: string
}

export function rewardForStreakDay(day: number): RewardMilestone | null {
  if (day === 5 || day === 10 || day === 15) return { day, amountYuan: 10 }
  if (day === 20) return { day, amountYuan: 50 }
  if (day === 30) return { day, amountYuan: 100 }
  if (day > 30 && (day - 30) % 15 === 0) {
    const doublings = (day - 30) / 15
    return { day, amountYuan: 100 * 2 ** doublings }
  }
  return null
}

export function rewardMilestones(currentStreak: number, claimedDays: number[]): RewardMilestoneState[] {
  const maxVisibleDay = Math.max(60, nextMilestoneDay(currentStreak))
  const milestones: RewardMilestoneState[] = []
  for (let day = 5; day <= maxVisibleDay; day += 5) {
    const reward = rewardForStreakDay(day)
    if (!reward) continue
    milestones.push({
      ...reward,
      reached: currentStreak >= day,
      claimed: claimedDays.includes(day),
    })
  }
  return milestones
}

export function nextRewardMilestone(input: NextRewardInput): NextRewardMilestone | null {
  const claimed = new Set(input.claimedDays)
  const next = rewardMilestones(input.currentStreak, input.claimedDays)
    .find((milestone) => milestone.reached && !claimed.has(milestone.day))
    ?? rewardMilestones(input.currentStreak + 60, input.claimedDays)
      .find((milestone) => !claimed.has(milestone.day) && milestone.day > input.currentStreak)

  if (!next) return null

  const reached = input.currentStreak >= next.day
  const claimable = reached && input.completedAllTasksToday
  const requirement = !reached
    ? `连续签到 ${next.day} 天可领取`
    : input.completedAllTasksToday
    ? '可以领取'
    : '完成今日所有任务后可领取'

  return {
    day: next.day,
    amountYuan: next.amountYuan,
    claimable,
    requirement,
  }
}

function nextMilestoneDay(currentStreak: number) {
  if (currentStreak < 5) return 5
  if (currentStreak < 10) return 10
  if (currentStreak < 15) return 15
  if (currentStreak < 20) return 20
  if (currentStreak < 30) return 30
  return 30 + Math.ceil((currentStreak - 30 + 1) / 15) * 15
}
