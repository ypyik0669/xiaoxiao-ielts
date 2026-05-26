<template>
  <aside class="sidebar-desktop">
    <div class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-mark">B</div>
        <div>
          <span class="sidebar-title">BandBoost</span>
          <span class="sidebar-subtitle">IELTS 学习工作台</span>
        </div>
      </div>

      <div class="sidebar-band">
        <div class="band-top">
          <span class="band-label">当前分数</span>
          <span class="status-pill primary">目标 {{ targetScore }}</span>
        </div>
        <div class="band-value">{{ predictedBand }}</div>
        <div class="band-target">距考试 {{ daysLeft }} 天 · 目标区间 {{ targetScore }}+</div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">
          <div class="nav-section-title">工作区</div>
          <RouterLink v-for="item in mainNav" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item-active">
            <AppIcon class="nav-icon" :name="item.icon" />
            <span class="nav-label">{{ item.label }}</span>
          </RouterLink>
        </div>

        <div class="nav-section">
          <div class="nav-section-title">训练</div>
          <RouterLink v-for="item in trainingNav" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item-active">
            <AppIcon class="nav-icon" :name="item.icon" />
            <span class="nav-label">{{ item.label }}</span>
            <span class="nav-dot" :class="`dot-${item.skill}`"></span>
          </RouterLink>
        </div>

        <div class="nav-section">
          <div class="nav-section-title">复盘</div>
          <RouterLink v-for="item in reviewNav" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item-active">
            <AppIcon class="nav-icon" :name="item.icon" />
            <span class="nav-label">{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="streak-display">
          <AppIcon name="streak" />
          <span>连续 {{ streak }} 天</span>
        </div>
        <div class="sidebar-user">
          <AppIcon name="user" />
          <span>{{ userName }}</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useDashboardStore } from '@/stores/dashboard'
import { useGamificationStore } from '@/stores/gamification'

const dashboard = useDashboardStore()
const gamification = useGamificationStore()

const predictedBand = computed(() => dashboard.predictedScores.overall.toFixed(1))
const targetScore = computed(() => dashboard.targetScore.toFixed(1))
const daysLeft = computed(() => dashboard.daysUntilExam)
const streak = computed(() => gamification.stats.currentStreak)
const userName = computed(() => dashboard.privateProfile.learnerName || '学习者')

interface NavItem {
  to: string
  icon: string
  label: string
  skill?: string
}

const mainNav: NavItem[] = [
  { to: '/', icon: 'home', label: '首页' },
  { to: '/diagnostic', icon: 'diagnostic', label: '诊断' },
  { to: '/plan', icon: 'plan', label: '学习计划' },
  { to: '/library', icon: 'library', label: '内容库' },
  { to: '/mock-tests', icon: 'exam', label: '模考' },
]

const trainingNav: NavItem[] = [
  { to: '/listening', icon: 'headphones', label: '听力', skill: 'L' },
  { to: '/reading', icon: 'book', label: '阅读', skill: 'R' },
  { to: '/writing', icon: 'pen', label: '写作', skill: 'W' },
  { to: '/speaking', icon: 'mic', label: '口语', skill: 'S' },
]

const reviewNav: NavItem[] = [
  { to: '/review', icon: 'review', label: '复盘中心' },
  { to: '/flashcards', icon: 'cards', label: '闪卡' },
  { to: '/coach', icon: 'users', label: '陪练面板' },
  { to: '/streak-repair', icon: 'streak', label: '补签小游戏' },
  { to: '/profile', icon: 'user', label: '个人状态' },
]
</script>

<style scoped>
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 100;
  display: flex;
  width: var(--sidebar-width);
  height: 100vh;
  flex-direction: column;
  overflow-y: auto;
  border-right: 1px solid var(--border-subtle);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.025), transparent 22%),
    rgba(11, 14, 21, 0.96);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.15rem 1rem;
}

.brand-mark {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 1px solid rgba(124, 140, 255, 0.36);
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(124, 140, 255, 0.24), rgba(124, 140, 255, 0.06));
  color: var(--text-primary);
  font-weight: 800;
}

.sidebar-title,
.sidebar-subtitle {
  display: block;
}

.sidebar-title {
  color: var(--text-primary);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
}

.sidebar-subtitle {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.sidebar-band {
  margin: 0 0.75rem 0.75rem;
  padding: 0.875rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.025);
}

.band-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.band-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.band-value {
  margin-top: 0.65rem;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1;
}

.band-target {
  margin-top: 0.35rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.sidebar-nav {
  flex: 1;
  padding: 0.25rem 0.6rem 0.75rem;
}

.nav-section { margin-bottom: 0.85rem; }

.nav-section-title {
  padding: 0.6rem 0.55rem 0.35rem;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 700;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 2.35rem;
  padding: 0.48rem 0.6rem;
  border: 1px solid transparent;
  border-radius: 10px;
  color: var(--text-secondary);
  font-size: 0.875rem;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}

.nav-item:hover {
  border-color: var(--border-subtle);
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-primary);
}

.nav-item-active {
  border-color: rgba(124, 140, 255, 0.28);
  background: rgba(124, 140, 255, 0.12);
  color: var(--text-primary);
}

.nav-icon {
  width: 1.05rem;
  height: 1.05rem;
  color: var(--text-muted);
}

.nav-item-active .nav-icon { color: var(--primary-hover); }
.nav-label { flex: 1; }

.nav-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  opacity: 0.8;
}

.dot-L { background: var(--listening); }
.dot-R { background: var(--reading); }
.dot-W { background: var(--writing); }
.dot-S { background: var(--speaking); }

.sidebar-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.85rem;
  border-top: 1px solid var(--border-subtle);
}

.streak-display,
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.streak-display svg,
.sidebar-user svg {
  color: var(--text-muted);
  font-size: 0.95rem;
}
</style>
