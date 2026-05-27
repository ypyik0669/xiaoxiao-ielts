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

const MAX_REWARD_DAY = 180

export function rewardForStreakDay(day: number): RewardMilestone | null {
  if (day === 5 || day === 10 || day === 15) return { day, amountYuan: 10 }
  if (day >= 20 && day <= MAX_REWARD_DAY && day % 5 === 0) {
    const doublings = Math.floor((day - 20) / 15)
    return { day, amountYuan: 50 * 2 ** doublings }
  }
  return null
}

export function rewardMilestones(currentStreak: number, claimedDays: number[]): RewardMilestoneState[] {
  const milestones: RewardMilestoneState[] = []
  for (let day = 5; day <= MAX_REWARD_DAY; day += 5) {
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
  const milestones = rewardMilestones(input.currentStreak, input.claimedDays)
  const next = milestones
    .find((milestone) => milestone.reached && !claimed.has(milestone.day))
    ?? milestones.find((milestone) => !claimed.has(milestone.day) && milestone.day > input.currentStreak)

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
