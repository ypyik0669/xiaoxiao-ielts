<script setup lang="ts">
import { computed } from 'vue'
import type { SkillScores, SkillKey } from '@/types'
import { SKILL_COLORS, SKILL_LABELS } from '@/types'

const props = defineProps<{
  scores: SkillScores
}>()

const cx = 140
const cy = 140
const r = 95
const gridLevels = [0.25, 0.5, 0.75, 1.0]

const skillOrder: SkillKey[] = ['L', 'R', 'W', 'S']

function vertexAt(i: number, radius: number): { x: number; y: number } {
  const angle = (2 * Math.PI * i) / 4 - Math.PI / 2
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  }
}

function gridPoints(level: number): string {
  return skillOrder
    .map((_, i) => {
      const p = vertexAt(i, r * level)
      return `${p.x},${p.y}`
    })
    .join(' ')
}

const dataPoints = computed(() => {
  return skillOrder
    .map((key, i) => {
      const score = props.scores[key] ?? 0
      const dist = (score / 9) * r
      const p = vertexAt(i, dist)
      return `${p.x},${p.y}`
    })
    .join(' ')
})

function labelPos(
  i: number,
): { x: number; y: number; anchor: string; key: SkillKey } {
  const key = skillOrder[i]
  const score = props.scores[key] ?? 0
  const dist = r + 22
  const p = vertexAt(i, dist)

  let anchor = 'middle'
  if (i === 1) anchor = 'start'
  if (i === 3) anchor = 'end'

  return { x: p.x, y: p.y, anchor, key }
}

function labelYOffset(i: number): number {
  // tweak vertical centering per position
  if (i === 0) return -4
  if (i === 2) return 6
  return 2
}
</script>

<template>
  <div class="skill-radar card">
    <h3 class="radar-title">技能雷达</h3>
    <svg
      viewBox="0 0 280 280"
      xmlns="http://www.w3.org/2000/svg"
      class="radar-svg"
    >
      <!-- Background grid polygons -->
      <polygon
        v-for="level in gridLevels"
        :key="level"
        :points="gridPoints(level)"
        fill="none"
        stroke="var(--color-border)"
        stroke-width="1"
        :style="{ opacity: level === 1 ? 0.8 : 0.4 }"
      />

      <!-- Axis lines -->
      <line
        v-for="(_, i) in skillOrder"
        :key="'axis-' + i"
        :x1="cx"
        :y1="cy"
        :x2="vertexAt(i, r).x"
        :y2="vertexAt(i, r).y"
        stroke="var(--color-border)"
        stroke-width="1"
        opacity="0.5"
      />

      <!-- Data polygon -->
      <polygon
        :points="dataPoints"
        fill="rgba(124, 140, 255, 0.14)"
        stroke="var(--primary)"
        stroke-width="2"
        stroke-linejoin="round"
      />

      <!-- Data points -->
      <circle
        v-for="(key, i) in skillOrder"
        :key="'dot-' + key"
        :cx="vertexAt(i, (props.scores[key] ?? 0) / 9 * r).x"
        :cy="vertexAt(i, (props.scores[key] ?? 0) / 9 * r).y"
        r="5"
        :fill="SKILL_COLORS[key]"
        stroke="var(--color-surface)"
        stroke-width="2"
      />

      <!-- Labels -->
      <text
        v-for="(_, i) in skillOrder"
        :key="'label-' + i"
        :x="labelPos(i).x"
        :y="labelPos(i).y + labelYOffset(i)"
        :text-anchor="labelPos(i).anchor"
        fill="var(--color-text-secondary)"
        font-size="12"
        font-family="var(--font-body)"
      >
        {{ SKILL_LABELS[labelPos(i).key] }}
        {{ (props.scores[labelPos(i).key] ?? 0).toFixed(1) }}
      </text>
    </svg>
  </div>
</template>

<style scoped>
.skill-radar {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.radar-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
  align-self: flex-start;
}

.radar-svg {
  width: 100%;
  max-width: 280px;
  aspect-ratio: 1;
}
</style>
