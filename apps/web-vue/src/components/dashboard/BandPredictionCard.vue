<script setup lang="ts">
import { computed } from 'vue'
import type { SkillScores, SkillKey } from '@/types'
import { SKILL_COLORS, SKILL_LABELS } from '@/types'

const props = defineProps<{
  scores: SkillScores
  targetScore: number
  trend?: number
}>()

const trend = computed(() => props.trend ?? 0)

const glowClass = computed(() => {
  if (props.scores.overall >= props.targetScore) return 'card-glow-green'
  if (props.scores.overall >= props.targetScore - 0.5) return 'card-glow-amber'
  return ''
})

const gap = computed(() => {
  const diff = props.targetScore - props.scores.overall
  return diff > 0 ? diff.toFixed(1) : '0'
})

const skillKeys: SkillKey[] = ['L', 'R', 'W', 'S']
</script>

<template>
  <div class="card band-prediction-card" :class="glowClass">
    <div class="header-row">
      <span class="label text-sm text-muted">预测分数</span>
      <span v-if="trend > 0" class="trend-badge">&#8593; +{{ trend.toFixed(1) }}</span>
    </div>

    <div class="score-display">
      <span class="score-value">{{ scores.overall.toFixed(1) }}</span>
      <span class="score-divider">/</span>
      <span class="score-max">9.0</span>
    </div>

    <p class="target-label">
      目标 {{ targetScore.toFixed(0) }} &#183; 还差 {{ gap }} 分
    </p>

    <div class="skills-grid">
      <div
        v-for="key in skillKeys"
        :key="key"
        class="skill-cell"
      >
        <div
          class="skill-bar"
          :style="{ backgroundColor: SKILL_COLORS[key] }"
        ></div>
        <div class="skill-info">
          <span class="skill-name text-xs text-muted">{{ SKILL_LABELS[key] }}</span>
          <span class="skill-score">{{ scores[key].toFixed(1) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.band-prediction-card {
  padding: 1.5rem;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.trend-badge {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-green);
  background: rgba(16, 185, 129, 0.1);
  padding: 0.15rem 0.5rem;
  border-radius: var(--radius-sm);
}

.score-display {
  display: flex;
  align-items: baseline;
  gap: 0.125rem;
  margin-bottom: 0.25rem;
}

.score-value {
  font-family: var(--font-display);
  font-size: 4rem;
  line-height: 1;
  background: linear-gradient(135deg, var(--color-primary-light), #2dd4bf);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.score-divider {
  font-family: var(--font-mono);
  font-size: 1rem;
  color: var(--color-text-muted);
  margin: 0 0.125rem;
}

.score-max {
  font-family: var(--font-mono);
  font-size: 1rem;
  color: var(--color-text-muted);
}

.target-label {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  margin-bottom: 1.25rem;
}

.skills-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.625rem;
}

.skill-cell {
  display: flex;
  align-items: stretch;
  gap: 0.5rem;
  background: var(--color-surface-2);
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.625rem;
}

.skill-bar {
  width: 3px;
  border-radius: 2px;
  flex-shrink: 0;
}

.skill-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.skill-name {
  line-height: 1.2;
}

.skill-score {
  font-family: var(--font-mono);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-text);
  line-height: 1.3;
}
</style>
