<script setup lang="ts">
import type { ErrorLog, SkillKey } from '@/types'
import { SKILL_COLORS, SKILL_LABELS } from '@/types'

defineProps<{
  errors: ErrorLog[]
}>()

function skillPillStyle(key: SkillKey): Record<string, string> {
  return {
    backgroundColor: SKILL_COLORS[key] + '26',
    color: SKILL_COLORS[key],
  }
}
</script>

<template>
  <div class="recent-errors card">
    <h3 class="errors-title">最近误差热点</h3>

    <div v-if="errors.length === 0" class="errors-empty">
      暂无误差记录。完成一次练习后，这里会显示最值得复盘的问题。
    </div>

    <ul v-else class="errors-list">
      <li v-for="err in errors" :key="err.id" class="error-item">
        <span class="error-skill-tag" :style="skillPillStyle(err.skill)">
          {{ SKILL_LABELS[err.skill] }}
        </span>
        <div class="error-body">
          <span class="error-tag font-semibold">{{ err.tag }}</span>
          <span class="error-desc text-sm text-muted">{{ err.description }}</span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.recent-errors {
  display: flex;
  flex-direction: column;
}

.errors-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 0.75rem;
}

.errors-empty {
  text-align: center;
  padding: 1.5rem 1rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.errors-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.error-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
}

.error-item:last-child {
  border-bottom: none;
}

.error-skill-tag {
  display: inline-block;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  border: 1px solid currentColor;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  line-height: 1.4;
}

.error-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.error-tag {
  font-size: 0.875rem;
  color: var(--color-text);
}

.error-desc {
  line-height: 1.5;
}
</style>
