<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps<{
  days: number
  recoveryCards: number
  repairAvailable?: boolean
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

    <p v-if="recoveryCards > 0" class="streak-hint text-xs text-muted">
      还有 {{ recoveryCards }} 个恢复卡可用
    </p>
    <RouterLink v-else-if="repairAvailable" class="repair-link" to="/streak-repair">
      玩补签小游戏
    </RouterLink>
    <p v-else class="streak-hint text-xs text-muted">
      今天完成学习记录后会更新连续天数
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

.streak-label {
  color: var(--text-secondary);
}

.streak-count {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.streak-number {
  font-family: var(--font-display);
  font-size: 2.35rem;
  line-height: 1;
  color: var(--text-primary);
}

.streak-unit {
  font-size: 1rem;
  color: var(--text-secondary);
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
  background: var(--surface-elevated);
  transition: background 0.2s ease, box-shadow 0.2s ease;
}

.dot-active {
  background: rgba(124, 140, 255, 0.16);
}

.dot-today {
  box-shadow: 0 0 0 2px var(--primary);
}

.dot-label {
  color: var(--text-muted);
  line-height: 1;
}

.streak-hint {
  text-align: center;
}

.repair-link {
  display: flex;
  justify-content: center;
  padding: 0.55rem 0.7rem;
  border: 1px solid rgba(77, 186, 140, 0.28);
  border-radius: var(--radius);
  color: var(--success);
  font-size: 0.8125rem;
  font-weight: 700;
  background: rgba(77, 186, 140, 0.08);
}
</style>
