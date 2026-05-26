<template>
  <div class="page-shell profile-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">账号数据</p>
        <h1 class="page-title">{{ dashboard.privateProfile.learnerName }}的学习状态</h1>
        <p class="page-subtitle">这里展示当前登录账号自己的任务、进度、连续签到和红包领取状态。</p>
      </div>
      <button class="btn btn-secondary" type="button" @click="signOut">退出登录</button>
    </header>

    <section class="profile-grid">
      <article class="card identity-card">
        <span class="meta-label">当前账号</span>
        <strong>{{ auth.user?.email ?? '未读取到邮箱' }}</strong>
        <div class="identity-meta">
          <span>目标 {{ dashboard.targetScore.toFixed(1) }}</span>
          <span>考试 {{ dashboard.targetDate }}</span>
          <span>第 {{ dashboard.currentWeek }} 周</span>
        </div>
      </article>

      <article class="card stat-card">
        <span class="meta-label">今日任务</span>
        <strong>{{ dashboard.completedCount }}/{{ dashboard.totalCount }}</strong>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: taskProgressPercent + '%' }"></div>
        </div>
      </article>

      <article class="card stat-card">
        <span class="meta-label">连续签到</span>
        <strong>{{ gamification.stats.currentStreak }} 天</strong>
        <span class="stat-hint">最佳 {{ gamification.stats.bestStreak }} 天</span>
      </article>

      <article class="card stat-card">
        <span class="meta-label">学习经验</span>
        <strong>Lv.{{ gamification.level }}</strong>
        <span class="stat-hint">{{ gamification.stats.totalXP }} XP</span>
      </article>
    </section>

    <section class="profile-columns">
      <article class="card progress-panel">
        <div class="panel-title-row">
          <div>
            <p class="page-kicker">红包奖励</p>
            <h2>连续签到里程碑</h2>
          </div>
          <span class="status-pill" :class="{ success: allTasksComplete }">
            {{ allTasksComplete ? '今日已完成' : '今日未完成' }}
          </span>
        </div>

        <div class="reward-list">
          <div v-for="milestone in visibleRewards" :key="milestone.day" class="reward-row">
            <div>
              <strong>{{ milestone.day }} 天 · ¥{{ milestone.amountYuan }}</strong>
              <span>
                {{ milestone.claimed ? '已领取' : milestone.reached ? '已达成' : `还差 ${milestone.day - gamification.stats.currentStreak} 天` }}
              </span>
            </div>
            <button
              class="btn btn-secondary reward-button"
              type="button"
              :disabled="!milestone.reached || milestone.claimed || !allTasksComplete || claimingDay === milestone.day"
              @click="claim(milestone.day)"
            >
              {{ milestone.claimed ? '已领' : '领取' }}
            </button>
          </div>
        </div>

        <p v-if="claimMessage" class="panel-message" :class="{ error: claimMessageIsError }">
          {{ claimMessage }}
        </p>
      </article>

      <article class="card progress-panel">
        <div class="panel-title-row">
          <div>
            <p class="page-kicker">学习画像</p>
            <h2>账号进度</h2>
          </div>
          <RouterLink class="btn btn-secondary" to="/settings">调整计划</RouterLink>
        </div>

        <div class="metric-list">
          <div v-for="metric in learningMetrics" :key="metric.label" class="metric-row">
            <span>{{ metric.label }}</span>
            <strong>{{ metric.value }}</strong>
          </div>
        </div>

        <RouterLink v-if="repairAvailable" class="repair-banner" to="/streak-repair">
          昨天断签可补：完成一个排序小游戏恢复连续记录
        </RouterLink>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/supabase-auth'
import { useDashboardStore } from '@/stores/dashboard'
import { useGamificationStore } from '@/stores/gamification'
import { daysBetween, todayIso } from '@/services/privateStudyPlan'

const auth = useAuthStore()
const dashboard = useDashboardStore()
const gamification = useGamificationStore()
const router = useRouter()

const claimingDay = ref<number | null>(null)
const claimMessage = ref('')
const claimMessageIsError = ref(false)

const allTasksComplete = computed(() =>
  dashboard.totalCount > 0 && dashboard.completedCount === dashboard.totalCount
)
const taskProgressPercent = computed(() => Math.round(dashboard.completionRate * 100))
const visibleRewards = computed(() => gamification.cashRewardMilestones.slice(0, 8))
const yesterday = computed(() => shiftIsoDate(dashboard.today, -1))
const repairAvailable = computed(() => {
  const lastStudyDate = gamification.stats.lastStudyDate
  return Boolean(lastStudyDate)
    && daysBetween(lastStudyDate, dashboard.today) === 2
    && !gamification.stats.repairedDates.includes(yesterday.value)
})
const learningMetrics = computed(() => [
  { label: '二稿完成', value: `${gamification.stats.draft2Count} 次` },
  { label: '口语重录', value: `${gamification.stats.retakeCount} 次` },
  { label: '闪卡复习', value: `${gamification.stats.flashcardReviewCount} 张` },
  { label: '错题复盘', value: `${gamification.stats.errorLogCount} 条` },
  { label: '模考完成', value: `${gamification.stats.mockTestCount} 次` },
])

async function claim(day: number) {
  claimMessage.value = ''
  claimMessageIsError.value = false
  claimingDay.value = day
  try {
    const reward = await gamification.claimReward(day, allTasksComplete.value)
    claimMessage.value = reward ? `已记录 ¥${reward.amountYuan} 红包` : '这个里程碑已经处理过了'
  } catch (error) {
    claimMessageIsError.value = true
    claimMessage.value = error instanceof Error ? error.message : '领取失败'
  } finally {
    claimingDay.value = null
  }
}

async function signOut() {
  await auth.signOut()
  await router.replace('/login')
}

function shiftIsoDate(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + days)
  return todayIso(date)
}
</script>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.profile-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(180px, 1fr));
  gap: 1rem;
}

.identity-card,
.stat-card {
  display: flex;
  min-height: 132px;
  flex-direction: column;
  justify-content: space-between;
}

.identity-card strong,
.stat-card strong {
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: 2rem;
  line-height: 1;
}

.identity-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.stat-hint {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.profile-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  gap: 1rem;
  align-items: start;
}

.progress-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.panel-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.panel-title-row h2 {
  color: var(--text-primary);
  font-size: 1.15rem;
}

.reward-list,
.metric-list {
  display: grid;
  gap: 0.65rem;
}

.reward-row,
.metric-row {
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
}

.reward-row strong,
.metric-row strong {
  color: var(--text-primary);
}

.reward-row span,
.metric-row span {
  display: block;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.reward-button {
  min-width: 72px;
}

.panel-message {
  color: var(--success);
  font-size: 0.875rem;
}

.panel-message.error {
  color: var(--danger);
}

.repair-banner {
  padding: 0.85rem;
  border: 1px solid rgba(77, 186, 140, 0.28);
  border-radius: var(--radius);
  background: rgba(77, 186, 140, 0.08);
  color: var(--success);
  font-weight: 700;
}

@media (max-width: 1180px) {
  .profile-grid,
  .profile-columns {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 760px) {
  .profile-grid,
  .profile-columns {
    grid-template-columns: 1fr;
  }

  .panel-title-row,
  .reward-row {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
