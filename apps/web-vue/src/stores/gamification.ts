import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Badge } from '@/types'
import { XP_RULES } from '@/types'

export const BADGES: Badge[] = [
  { id: 'streak_7', name: '一周稳定学习', description: '连续学习 7 天', icon: 'streak' },
  { id: 'streak_30', name: '一月稳定学习', description: '连续学习 30 天', icon: 'streak' },
  { id: 'draft2_5', name: '二稿循环建立', description: '完成 5 篇二稿', icon: 'writing' },
  { id: 'draft2_20', name: '写作复改稳定', description: '完成 20 篇二稿', icon: 'writing' },
  { id: 'retake_10', name: '口语重录习惯', description: '重录 10 次', icon: 'speaking' },
  { id: 'flashcard_100', name: '词块复现 100', description: '复习 100 张闪卡', icon: 'flashcards' },
  { id: 'flashcard_500', name: '词块复现 500', description: '复习 500 张闪卡', icon: 'flashcards' },
  { id: 'error_20', name: '误差复盘 20', description: '记录 20 条误差日志', icon: 'review' },
  { id: 'mock_3', name: '三次模考完成', description: '完成 3 次周模考', icon: 'exam' },
  { id: 'mock_10', name: '十次模考完成', description: '完成 10 次模考', icon: 'exam' },
]

interface GamificationStats {
  totalXP: number
  currentStreak: number
  bestStreak: number
  draft2Count: number
  retakeCount: number
  flashcardReviewCount: number
  errorLogCount: number
  mockTestCount: number
  earnedBadgeIds: string[]
  lastStudyDate: string
  recoveryCards: number
  weeklyMockCompleted: boolean
}

export const useGamificationStore = defineStore('gamification', () => {
  const stats = ref<GamificationStats>(loadStats())

  const earnedBadges = computed(() =>
    BADGES.filter(b => stats.value.earnedBadgeIds.includes(b.id))
  )

  const unearnedBadges = computed(() =>
    BADGES.filter(b => !stats.value.earnedBadgeIds.includes(b.id))
  )

  const level = computed(() => Math.floor(stats.value.totalXP / 100) + 1)
  const xpToNextLevel = computed(() => 100 - (stats.value.totalXP % 100))

  // Badge progress
  const badgeProgress = computed(() =>
    BADGES.map(b => {
      const current = getStatForBadge(b.id)
      const target = getTargetForBadge(b.id)
      return { ...b, current, target, percent: Math.min(100, Math.round((current / target) * 100)) }
    }).filter(b => !stats.value.earnedBadgeIds.includes(b.id))
  )

  function awardXP(action: string) {
    const xp = XP_RULES[action] || 0
    stats.value.totalXP += xp
    checkBadges()
    saveStats()
    return xp
  }

  function logActivity(action: string) {
    const xp = awardXP(action)
    // Update specific counters
    if (action === 'complete_draft2') stats.value.draft2Count++
    if (action === 'complete_retake') stats.value.retakeCount++
    if (action === 'flashcard_session') stats.value.flashcardReviewCount++
    if (action === 'complete_error_log') stats.value.errorLogCount++
    if (action === 'weekly_mock_test') stats.value.mockTestCount++

    // Update streak
    const today = new Date().toISOString().split('T')[0]
    if (stats.value.lastStudyDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      if (stats.value.lastStudyDate === yesterday) {
        stats.value.currentStreak++
      } else {
        // Streak broken — use recovery card if available
        if (stats.value.recoveryCards > 0) {
          stats.value.recoveryCards--
          stats.value.currentStreak++
        } else {
          stats.value.currentStreak = 1
        }
      }
      stats.value.lastStudyDate = today
      if (stats.value.currentStreak > stats.value.bestStreak) {
        stats.value.bestStreak = stats.value.currentStreak
      }
    }

    if (action === 'weekly_mock_test') stats.value.weeklyMockCompleted = true

    checkBadges()
    saveStats()
    return xp
  }

  function checkBadges() {
    const s = stats.value
    const checks: [string, boolean][] = [
      ['streak_7', s.currentStreak >= 7],
      ['streak_30', s.currentStreak >= 30],
      ['draft2_5', s.draft2Count >= 5],
      ['draft2_20', s.draft2Count >= 20],
      ['retake_10', s.retakeCount >= 10],
      ['flashcard_100', s.flashcardReviewCount >= 100],
      ['flashcard_500', s.flashcardReviewCount >= 500],
      ['error_20', s.errorLogCount >= 20],
      ['mock_3', s.mockTestCount >= 3],
      ['mock_10', s.mockTestCount >= 10],
    ]
    for (const [id, earned] of checks) {
      if (earned && !s.earnedBadgeIds.includes(id)) {
        s.earnedBadgeIds.push(id)
      }
    }
  }

  function saveStats() {
    localStorage.setItem('bandboost_gamification', JSON.stringify(stats.value))
  }

  function loadStats(): GamificationStats {
    try {
      const saved = localStorage.getItem('bandboost_gamification')
      if (saved) {
        const parsed = JSON.parse(saved)
        if ('weeklyBossCompleted' in parsed && !('weeklyMockCompleted' in parsed)) {
          parsed.weeklyMockCompleted = parsed.weeklyBossCompleted
        }
        return parsed
      }
    } catch {}
    return {
      totalXP: 320,
      currentStreak: 7,
      bestStreak: 12,
      draft2Count: 4,
      retakeCount: 3,
      flashcardReviewCount: 45,
      errorLogCount: 8,
      mockTestCount: 1,
      earnedBadgeIds: ['streak_7'],
      lastStudyDate: new Date().toISOString().split('T')[0],
      recoveryCards: 1,
      weeklyMockCompleted: false,
    }
  }

  return {
    stats, earnedBadges, unearnedBadges, badgeProgress, level, xpToNextLevel,
    awardXP, logActivity, checkBadges,
  }
})

function getStatForBadge(badgeId: string): number {
  const store = useGamificationStore()
  const s = store.stats
  const map: Record<string, number> = {
    streak_7: s.currentStreak, streak_30: s.currentStreak,
    draft2_5: s.draft2Count, draft2_20: s.draft2Count,
    retake_10: s.retakeCount,
    flashcard_100: s.flashcardReviewCount, flashcard_500: s.flashcardReviewCount,
    error_20: s.errorLogCount,
    mock_3: s.mockTestCount, mock_10: s.mockTestCount,
  }
  return map[badgeId] || 0
}

function getTargetForBadge(badgeId: string): number {
  const map: Record<string, number> = {
    streak_7: 7, streak_30: 30,
    draft2_5: 5, draft2_20: 20,
    retake_10: 10,
    flashcard_100: 100, flashcard_500: 500,
    error_20: 20,
    mock_3: 3, mock_10: 10,
  }
  return map[badgeId] || 1
}
