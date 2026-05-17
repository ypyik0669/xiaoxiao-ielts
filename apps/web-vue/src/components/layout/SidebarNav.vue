<template>
  <aside class="sidebar-desktop">
    <div class="sidebar">
      <!-- Logo -->
      <div class="sidebar-brand">
        <span class="sidebar-logo">⚡</span>
        <span class="sidebar-title">BandBoost</span>
      </div>

      <!-- 目标分数 -->
      <div class="sidebar-band">
        <div class="band-label">目标分数</div>
        <div class="band-value">{{ predictedBand }}</div>
        <div class="band-target">目标 {{ targetScore }} · 距考试 {{ daysLeft }} 天</div>
      </div>

      <!-- 导航菜单 -->
      <nav class="sidebar-nav">
        <div class="nav-section">
          <div class="nav-section-title">主菜单</div>
          <RouterLink v-for="item in mainNav" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item-active">
            <span class="nav-icon">{{ item.icon }}</span>
            <span class="nav-label">{{ item.label }}</span>
          </RouterLink>
        </div>

        <div class="nav-section">
          <div class="nav-section-title">训练</div>
          <RouterLink v-for="item in trainingNav" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item-active">
            <span class="nav-icon">{{ item.icon }}</span>
            <span class="nav-label">{{ item.label }}</span>
            <span class="nav-dot" :class="`dot-${item.skill}`"></span>
          </RouterLink>
        </div>

        <div class="nav-section">
          <div class="nav-section-title">复盘</div>
          <RouterLink v-for="item in reviewNav" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item-active">
            <span class="nav-icon">{{ item.icon }}</span>
            <span class="nav-label">{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <!-- 底部: Streak & 用户 -->
      <div class="sidebar-footer">
        <div class="streak-display">
          <span class="streak-icon">🔥</span>
          <span class="streak-text">连续 {{ streak }} 天</span>
        </div>
        <div class="sidebar-user">
          <span class="user-avatar">👤</span>
          <span class="user-name">{{ userName }}</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const predictedBand = ref('5.5')
const targetScore = ref(6.5)
const daysLeft = ref(79)
const streak = ref(7)
const userName = ref('学习者')

interface NavItem {
  to: string
  icon: string
  label: string
  skill?: string
}

const mainNav: NavItem[] = [
  { to: '/', icon: '📊', label: '首页' },
  { to: '/diagnostic', icon: '🔬', label: '诊断' },
  { to: '/plan', icon: '📋', label: '学习计划' },
  { to: '/library', icon: '🗂️', label: '内容库' },
  { to: '/mock-tests', icon: '⚔️', label: '模考' },
]

const trainingNav: NavItem[] = [
  { to: '/listening', icon: '🎧', label: '听力', skill: 'L' },
  { to: '/reading', icon: '📖', label: '阅读', skill: 'R' },
  { to: '/writing', icon: '✍️', label: '写作', skill: 'W' },
  { to: '/speaking', icon: '🎤', label: '口语', skill: 'S' },
]

const reviewNav: NavItem[] = [
  { to: '/review', icon: '🔍', label: '复盘中心' },
  { to: '/flashcards', icon: '🃏', label: '闪卡' },
  { to: '/coach', icon: '👥', label: '陪练面板' },
]
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: var(--sidebar-width);
  height: 100vh;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  z-index: 100;
}

/* Brand / Logo area */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
}

.sidebar-logo {
  font-size: 1.5rem;
}

.sidebar-title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 400;
  letter-spacing: -0.5px;
  color: var(--color-text);
}

/* Band score display */
.sidebar-band {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
  text-align: center;
}

.band-label {
  font-size: 0.6875rem;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.25rem;
}

.band-value {
  font-family: var(--font-display);
  font-size: 2.25rem;
  line-height: 1.1;
  background: linear-gradient(135deg, var(--color-primary), var(--color-speaking));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.band-target {
  font-size: 0.6875rem;
  color: var(--color-text-muted);
  margin-top: 0.25rem;
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  padding: 0.75rem 0;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 0.5rem;
}

.nav-section-title {
  padding: 0.625rem 1.25rem 0.25rem;
  font-size: 0.625rem;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 1.5px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 1.25rem;
  color: var(--color-text-secondary);
  font-size: 0.8125rem;
  border-left: 3px solid transparent;
  transition: all 0.15s ease;
  font-family: var(--font-body);
}

.nav-item:hover {
  color: var(--color-text);
  background: rgba(99, 102, 241, 0.06);
}

.nav-item-active {
  color: var(--color-text);
  background: rgba(99, 102, 241, 0.1);
  border-left-color: var(--color-primary);
}

.nav-icon {
  font-size: 0.875rem;
  width: 22px;
  text-align: center;
  flex-shrink: 0;
}

.nav-label {
  flex: 1;
}

/* Skill color dots */
.nav-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-L { background: var(--color-listening); }
.dot-R { background: var(--color-reading); }
.dot-W { background: var(--color-writing); }
.dot-S { background: var(--color-speaking); }

/* Footer */
.sidebar-footer {
  padding: 0.75rem 1.25rem;
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.streak-display {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: var(--color-amber);
}

.streak-icon {
  font-size: 0.875rem;
}

.streak-text {
  color: var(--color-text-secondary);
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.user-avatar {
  font-size: 1.125rem;
}

.user-name {
  color: var(--color-text-muted);
}
</style>
