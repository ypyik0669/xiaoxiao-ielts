<template>
  <div class="dashboard page-shell">
    <header class="page-header">
      <div>
        <p class="page-kicker">今日工作台</p>
        <h1 class="page-title">今天最应该做什么？</h1>
        <p class="page-subtitle">保持每天稳定训练，把注意力放在最能推动总分的下一项任务上。</p>
      </div>
      <RouterLink class="btn btn-secondary" to="/settings">调整计划</RouterLink>
    </header>

    <section class="summary-row">
      <article v-for="item in summaryItems" :key="item.label" class="summary-card card">
        <span class="meta-label">{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
        <span>{{ item.detail }}</span>
      </article>
    </section>

    <section class="dashboard-grid">
      <main class="dash-main">
        <article class="hero-study-card next-study-card">
          <div class="next-copy">
            <span class="status-pill primary">下一步建议</span>
            <h2>{{ cleanNextTitle }}</h2>
            <p>{{ store.nextAction.description }}</p>
            <div class="next-meta">
              <span>预计 {{ nextTask?.duration ?? '15 分钟' }}</span>
              <span>当前第 {{ store.currentWeek }} 周</span>
            </div>
            <RouterLink class="btn next-cta" :to="nextTask?.route ?? '/review'">开始这项训练</RouterLink>
          </div>
          <div class="next-score">
            <span class="meta-label">预测总分</span>
            <strong>{{ store.predictedScores.overall.toFixed(1) }}</strong>
            <span>目标 {{ store.targetScore.toFixed(1) }}</span>
          </div>
        </article>

        <div class="secondary-grid">
          <TodayTaskQueue :tasks="store.tasks" @toggle="store.toggleTask" />
          <RecentErrors :errors="store.recentErrors" />
        </div>
      </main>

      <aside class="dash-side right-rail">
        <StreakWidget
          :days="gamification.stats.currentStreak"
          :recovery-cards="gamification.stats.recoveryCards"
          :repair-available="repairAvailable"
        />
        <div class="card quiet-progress">
          <div class="xp-header">
            <span class="font-semibold">累计学习量</span>
            <span class="status-pill">Lv.{{ gamification.level }}</span>
          </div>
          <strong>{{ gamification.stats.totalXP }} XP</strong>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: xpProgressPercent + '%' }"></div>
          </div>
          <p>安静记录学习连续性，不用把它当成游戏目标。</p>
        </div>
        <SkillRadar :scores="store.predictedScores" />
        <NextAction :action="store.nextAction" />
        <div v-if="store.coachNotes.length > 0" class="card coach-card">
          <h3 class="font-semibold coach-heading">陪练留言</h3>
          <div v-for="note in store.coachNotes" :key="note.id" class="coach-note">
            <p class="text-sm">"{{ note.note }}"</p>
            <span class="text-xs text-muted">{{ note.coachName }} · {{ note.createdAt }}</span>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import TodayTaskQueue from '@/components/dashboard/TodayTaskQueue.vue'
import StreakWidget from '@/components/dashboard/StreakWidget.vue'
import SkillRadar from '@/components/dashboard/SkillRadar.vue'
import RecentErrors from '@/components/dashboard/RecentErrors.vue'
import NextAction from '@/components/dashboard/NextAction.vue'
import { useGamificationStore } from '@/stores/gamification'
import { daysBetween, todayIso } from '@/services/privateStudyPlan'

const store = useDashboardStore()
const gamification = useGamificationStore()

const nextTask = computed(() => store.tasks.find(task => !task.done) ?? null)
const cleanNextTitle = computed(() => store.nextAction.title.replace(/^下一步：/, ''))
const xpProgressPercent = computed(() => (gamification.stats.totalXP % 100) / 100 * 100)
const yesterday = computed(() => shiftIsoDate(store.today, -1))
const repairAvailable = computed(() => {
  const lastStudyDate = gamification.stats.lastStudyDate
  return Boolean(lastStudyDate)
    && daysBetween(lastStudyDate, store.today) === 2
    && !gamification.stats.repairedDates.includes(yesterday.value)
})
const summaryItems = computed(() => [
  { label: '当前分数', value: store.predictedScores.overall.toFixed(1), detail: '当前预测' },
  { label: '目标分数', value: store.targetScore.toFixed(1), detail: '目标分数' },
  { label: '剩余天数', value: `${store.daysUntilExam}`, detail: '距考试' },
  { label: '连续学习', value: `${gamification.stats.currentStreak} 天`, detail: '连续学习' },
])
function shiftIsoDate(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + days)
  return todayIso(date)
}
</script>

<style scoped>
.summary-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.summary-card {
  display: flex;
  min-height: 116px;
  flex-direction: column;
  justify-content: space-between;
}

.summary-card strong {
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: 2.25rem;
  line-height: 1;
}

.summary-card span:last-child {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(320px, 0.65fr);
  gap: 1rem;
  align-items: start;
}

.dash-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.next-study-card {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(220px, 0.5fr);
  gap: 1.5rem;
  min-height: 290px;
  padding: 1.5rem;
}

.next-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 0.85rem;
}

.next-copy h2 {
  max-width: 760px;
  font-size: clamp(1.7rem, 2.4vw, 2.2rem);
  line-height: 1.18;
}

.next-copy p {
  max-width: 680px;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.next-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.next-meta span {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.next-cta {
  margin-top: 0.35rem;
}

.next-score {
  position: relative;
  z-index: 1;
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-end;
  text-align: right;
}

.next-score strong {
  font-family: var(--font-display);
  font-size: 4rem;
  line-height: 1;
}

.next-score span:last-child {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.secondary-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 1rem;
}

.quiet-progress {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.quiet-progress strong {
  font-family: var(--font-display);
  font-size: 1.75rem;
}

.quiet-progress p {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.xp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.coach-heading { margin-bottom: 0.75rem; }

.coach-note {
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
}

.coach-note:not(:last-child) { margin-bottom: 0.625rem; }

@media (max-width: 1180px) {
  .summary-row,
  .secondary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .summary-row,
  .secondary-grid,
  .next-study-card {
    grid-template-columns: 1fr;
  }

  .next-score {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
