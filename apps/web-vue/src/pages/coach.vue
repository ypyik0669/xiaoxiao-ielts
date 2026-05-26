<template>
  <div class="page-shell coach-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">陪练面板</p>
        <h1 class="page-title">{{ coachHeadline }}</h1>
        <p class="page-subtitle">{{ coachSubtitle }}</p>
      </div>
      <div class="hero-stat">
        <span>连续学习</span>
        <strong>{{ streakDays }} 天</strong>
      </div>
    </header>

    <section class="hero-panel coach-hero">
      <div>
        <h2>今天的陪练重点</h2>
        <p>{{ coachFocus }}</p>
      </div>
      <button class="btn" @click="router.push('/')">查看今日任务</button>
    </section>

    <div class="coach-grid">
      <div class="card overview-card">
        <h2 class="section-title">今日学习情况</h2>
        <div class="overview-stats">
          <div class="ov-stat"><span class="ov-value">{{ taskProgressText }}</span><span class="ov-label">完成任务</span></div>
          <div class="ov-stat"><span class="ov-value">{{ totalXP }}</span><span class="ov-label">当前积分</span></div>
          <div class="ov-stat"><span class="ov-value">{{ streakDays }}</span><span class="ov-label">连续天数</span></div>
          <div class="ov-stat"><span class="ov-value">{{ weakestSkillLabel }}</span><span class="ov-label">当前弱项</span></div>
        </div>
        <div class="coach-insight">
          <p>建议留言</p>
          <blockquote>"{{ coachInsight }}"</blockquote>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">今日任务看板</h2>
        <div class="task-board">
          <div v-for="task in todayTasks" :key="task.id" class="tb-item" :class="{ done: task.done }">
            <span class="tb-skill-dot" :class="'dot-' + task.skill"></span>
            <span class="tb-name">{{ task.name }}</span>
            <span class="tb-time">{{ task.time }}</span>
            <span class="status-pill" :class="task.done ? 'success' : 'warning'">{{ task.done ? '完成' : '待做' }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">本周趋势</h2>
        <div class="trend-bars">
          <div v-for="day in weekTrend" :key="day.label" class="trend-day">
            <div class="trend-bar-wrap"><div class="trend-bar" :style="{ height: day.percent + '%' }"></div></div>
            <span class="trend-label">{{ day.label }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">留言建议</h2>
        <textarea v-model="coachMsg" class="coach-input" placeholder="给她留一条具体建议..." rows="3"></textarea>
        <button class="btn note-btn" @click="sendNote">发送留言</button>
        <div v-if="sentNotes.length" class="notes-list">
          <div v-for="note in sentNotes" :key="note.id" class="note-item">
            <p>"{{ note.text }}"</p>
            <span>刚刚发送</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">本周可达成目标</h2>
        <div v-for="b in badges" :key="b.name" class="badge-item">
          <span class="badge-name">{{ b.name }}</span>
          <span class="badge-progress">{{ b.progress }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import { useGamificationStore } from '@/stores/gamification'
import { SKILL_LABELS, type SkillKey } from '@/types'

const router = useRouter()
const dashboard = useDashboardStore()
const gamification = useGamificationStore()
const coachMsg = ref('')
const sentNotes = ref<{ id: number; text: string }[]>([])

const todayTasks = computed(() =>
  dashboard.tasks.map((task) => ({
    id: task.id,
    skill: task.skill,
    name: task.title,
    time: task.duration,
    done: task.done,
  })),
)

const taskProgressText = computed(() => `${dashboard.completedCount}/${dashboard.totalCount}`)
const totalXP = computed(() => gamification.stats.totalXP)
const streakDays = computed(() => gamification.stats.currentStreak)

const nextTask = computed(() => dashboard.tasks.find((task) => !task.done) ?? null)
const coachHeadline = computed(() =>
  nextTask.value
    ? `${dashboard.privateProfile.learnerName}今天最值得关注的是${nextTask.value.title}。`
    : `${dashboard.privateProfile.learnerName}今天的任务已经完成。`,
)
const coachSubtitle = computed(() =>
  `已完成 ${taskProgressText.value} 项任务。接下来最有价值的是${nextTask.value?.title ?? '轻量复盘和准备明天第一项任务'}。`,
)
const coachFocus = computed(() => dashboard.nextAction.description)
const coachInsight = computed(() =>
  dashboard.coachNotes[0]?.note || dashboard.nextAction.description,
)

const weakestSkill = computed<SkillKey>(() => {
  const unresolvedErrorCounts = dashboard.recentErrors
    .filter((error) => !error.resolved)
    .reduce<Partial<Record<SkillKey, number>>>((counts, error) => {
      counts[error.skill] = (counts[error.skill] ?? 0) + 1
      return counts
    }, {})

  const errorWeakest = (Object.entries(unresolvedErrorCounts) as [SkillKey, number][])
    .sort(([, a], [, b]) => b - a)[0]?.[0]
  if (errorWeakest) return errorWeakest

  return dashboard.privateProfile.weakSkills[0] ?? lowestPredictedSkill(dashboard.predictedScores)
})

const weakestSkillLabel = computed(() => SKILL_LABELS[weakestSkill.value])

const weekTrend = computed(() => {
  const weekStart = startOfWeek(new Date(`${dashboard.today}T00:00:00`))
  const levelProgress = gamification.stats.totalXP % 100
  const todayIndex = new Date(`${dashboard.today}T00:00:00`).getDay() || 7
  const todayPercent = Math.round(dashboard.completionRate * 100)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const label = date.toLocaleDateString('zh-CN', { weekday: 'short' }).replace('周', '')
    const isToday = index + 1 === todayIndex
    const isPast = index + 1 < todayIndex

    return {
      label,
      percent: isToday ? todayPercent : isPast ? levelProgress : 0,
    }
  })
})

const badges = computed(() =>
  gamification.badgeProgress.slice(0, 3).map((badge) => ({
    name: badge.name,
    progress: `${badge.current}/${badge.target}`,
  })),
)

function lowestPredictedSkill(scores: Record<SkillKey | 'overall', number>): SkillKey {
  return (Object.entries(scores) as [SkillKey | 'overall', number][])
    .filter(([key]) => key !== 'overall')
    .sort(([, a], [, b]) => a - b)[0]?.[0] as SkillKey
}

function startOfWeek(date: Date): Date {
  const day = date.getDay() || 7
  const weekStart = new Date(date)
  weekStart.setDate(date.getDate() - day + 1)
  return weekStart
}

function sendNote() {
  if (!coachMsg.value.trim()) return
  sentNotes.value.unshift({ id: Date.now(), text: coachMsg.value })
  coachMsg.value = ''
}
</script>

<style scoped>
.hero-stat {
  min-width: 132px;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: right;
}

.hero-stat span {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.hero-stat strong {
  font-size: 1.25rem;
}

.coach-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.5rem;
}

.coach-hero > * {
  position: relative;
  z-index: 1;
}

.coach-hero h2 {
  font-size: clamp(1.45rem, 2vw, 2rem);
}

.coach-hero p {
  max-width: 720px;
  margin-top: 0.55rem;
  color: var(--text-secondary);
}

.coach-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(280px, 0.8fr);
  gap: 1rem;
  align-items: start;
}

.overview-card {
  grid-row: span 2;
}

.overview-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-top: 1rem;
}

.ov-stat {
  padding: 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
  text-align: center;
}

.ov-value {
  display: block;
  color: var(--primary-hover);
  font-size: 1.25rem;
  font-weight: 700;
}

.ov-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.coach-insight {
  margin-top: 1rem;
  padding: 0.9rem;
  border: 1px solid rgba(124, 140, 255, 0.18);
  border-radius: var(--radius);
  background: rgba(124, 140, 255, 0.07);
}

.coach-insight p {
  color: var(--primary-hover);
  font-size: 0.75rem;
  font-weight: 650;
}

.coach-insight blockquote {
  margin-top: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.7;
}

.task-board {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
}

.tb-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.875rem;
}

.tb-item:last-child { border-bottom: none; }
.tb-item.done { opacity: 0.68; }

.tb-skill-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 999px;
}

.dot-L { background: var(--listening); }
.dot-R { background: var(--reading); }
.dot-W { background: var(--writing); }
.dot-S { background: var(--speaking); }
.dot-vocab { background: var(--primary); }

.tb-name { flex: 1; }
.tb-time { color: var(--text-muted); font-size: 0.75rem; }

.trend-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 130px;
  margin-top: 1rem;
}

.trend-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.trend-bar-wrap {
  width: 26px;
  height: 96px;
  display: flex;
  align-items: flex-end;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  overflow: hidden;
}

.trend-bar {
  width: 100%;
  min-height: 4px;
  border-radius: 999px 999px 0 0;
  background: linear-gradient(180deg, var(--primary-hover), var(--primary));
  transition: height 360ms ease;
}

.trend-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.coach-input {
  width: 100%;
  margin-top: 1rem;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
  color: var(--text-primary);
  resize: vertical;
}

.coach-input:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}

.note-btn {
  margin-top: 0.75rem;
}

.notes-list {
  margin-top: 0.9rem;
}

.note-item {
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.note-item p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.note-item span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.badge-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.875rem;
}

.badge-item:last-child { border-bottom: none; }
.badge-name { flex: 1; }
.badge-progress {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

@media (max-width: 1120px) {
  .coach-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .overview-card { grid-row: auto; }
}

@media (max-width: 768px) {
  .hero-stat { text-align: left; }
  .coach-hero {
    align-items: flex-start;
    flex-direction: column;
  }
  .coach-grid {
    grid-template-columns: 1fr;
  }
}
</style>
