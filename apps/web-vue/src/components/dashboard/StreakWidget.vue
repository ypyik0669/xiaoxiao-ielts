<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  days: number
}>()

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

const todayIndex = computed(() => {
  const d = new Date().getDay()
  return d === 0 ? 6 : d - 1
})

const isActive = (index: number): boolean => {
  if (props.days <= 0) return false
  const startIdx = (todayIndex.value - (props.days - 1) + 7) % 7
  if (startIdx <= todayIndex.value) {
    return index >= startIdx && index <= todayIndex.value
  }
  return index >= startIdx || index <= todayIndex.value
}
</script>

<template>
  <div class="card streak-widget">
    <div class="streak-header">
      <span class="streak-icon">&#128293;</span>
      <span class="streak-label text-sm">连续学习</span>
    </div>

    <div class="streak-count">
      <span class="streak-number">{{ days }}</span>
      <span class="streak-unit">天</span>
    </div>

    <div class="weekday-row">
      <div
        v-for="(label, index) in WEEKDAYS"
        :key="index"
        class="weekday-dot"
        :class="{
          'dot-active': isActive(index),
          'dot-today': index === todayIndex,
        }"
      >
        <span class="dot-label text-xs">{{ label }}</span>
      </div>
    </div>

    <p class="streak-hint text-xs text-muted">
      还有 1 个恢复卡可用
    </p>
  </div>
</template>

<style scoped>
.streak-widget {
  padding: 1.25rem;
}

.streak-header {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin-bottom: 0.5rem;
}

.streak-icon {
  font-size: 1.125rem;
}

.streak-label {
  color: var(--color-text-secondary);
}

.streak-count {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.streak-number {
  font-family: var(--font-display);
  font-size: 2.5rem;
  line-height: 1;
  color: var(--color-text);
}

.streak-unit {
  font-size: 1rem;
  color: var(--color-text-secondary);
}

.weekday-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.weekday-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-surface-2);
  transition: background 0.2s ease, box-shadow 0.2s ease;
}

.dot-active {
  background: rgba(99, 102, 241, 0.2);
}

.dot-today {
  box-shadow: 0 0 0 2px var(--color-primary);
}

.dot-label {
  color: var(--color-text-muted);
  line-height: 1;
}

.streak-hint {
  text-align: center;
}
</style>
