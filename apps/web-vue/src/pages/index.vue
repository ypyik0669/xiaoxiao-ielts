<template>
  <div class="dashboard">
    <!-- 左栏：主要信息 (7/10 width) -->
    <div class="dash-main">
      <BandPredictionCard
        :scores="store.predictedScores"
        :targetScore="store.targetScore"
      />
      <TodayTaskQueue
        :tasks="store.tasks"
        @toggle="store.toggleTask"
      />
      <RecentErrors :errors="store.recentErrors" />
    </div>

    <!-- 右栏：状态信息 (3/10 width) -->
    <div class="dash-side">
      <StreakWidget :days="store.streak" />

      <!-- 本周 XP -->
      <div class="card">
        <div class="xp-header">
          <span class="font-semibold">本周 XP</span>
          <span class="text-sm text-muted">Lv.{{ gamification.level }} · {{ gamification.xpToNextLevel }} XP 升级</span>
        </div>
        <div class="xp-nums">
          <span class="xp-total">{{ gamification.stats.totalXP }} XP</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: ((gamification.stats.totalXP % 100) / 100 * 100) + '%' }"></div>
        </div>
      </div>

      <SkillRadar :scores="store.predictedScores" />
      <NextAction :action="store.nextAction" />

      <!-- Weekly Boss -->
      <WeeklyBossCard :completed="gamification.stats.weeklyBossCompleted" />

      <!-- 教练留言 -->
      <div v-if="store.coachNotes.length > 0" class="card">
        <h3 class="font-semibold coach-heading">💬 教练留言</h3>
        <div
          v-for="note in store.coachNotes"
          :key="note.id"
          class="coach-note"
        >
          <p class="text-sm">"{{ note.note }}"</p>
          <span class="text-xs text-muted">— {{ note.coachName }} · {{ note.createdAt }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

import { useDashboardStore } from '@/stores/dashboard'
import BandPredictionCard from '@/components/dashboard/BandPredictionCard.vue'
import TodayTaskQueue from '@/components/dashboard/TodayTaskQueue.vue'
import StreakWidget from '@/components/dashboard/StreakWidget.vue'
import SkillRadar from '@/components/dashboard/SkillRadar.vue'
import RecentErrors from '@/components/dashboard/RecentErrors.vue'
import NextAction from '@/components/dashboard/NextAction.vue'
import WeeklyBossCard from '@/components/gamification/WeeklyBossCard.vue'
import { useGamificationStore } from '@/stores/gamification'

const store = useDashboardStore()
const gamification = useGamificationStore()
</script>

<style scoped>
.dashboard {
  display: grid;
  grid-template-columns: 7fr 3fr;
  gap: 1.25rem;
  align-items: start;
}

.dash-main,
.dash-side {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.xp-nums {
  margin-bottom: 0.5rem;
}

.xp-total {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary);
}

.progress-bar {
  height: 6px;
  background: var(--color-surface-2);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--color-amber);
  border-radius: 2px;
  transition: width 0.4s ease;
}

.xp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.coach-heading {
  margin-bottom: 0.625rem;
}

.coach-note {
  background: var(--color-surface-2);
  padding: 0.625rem 0.75rem;
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--color-primary);
}

.coach-note:not(:last-child) {
  margin-bottom: 0.5rem;
}

@media (max-width: 1024px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
}
</style>
