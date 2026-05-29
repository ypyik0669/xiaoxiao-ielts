<template>
  <div class="timer-panel" :class="`timer-${color}`">
    <div class="timer-display" :class="{ 'timer-critical': isCritical }">
      {{ formatted }}
    </div>
    <div v-if="!controlsLocked" class="timer-controls">
      <button
        v-if="!running"
        class="timer-btn"
        aria-label="开始计时"
        :disabled="time <= 0 && time !== total"
        @click="$emit('start')"
      >
        <AppIcon name="play" />
      </button>
      <button v-else class="timer-btn" aria-label="暂停计时" @click="$emit('pause')">
        <AppIcon name="pause" />
      </button>
      <button class="timer-btn" aria-label="重置题目" @click="$emit('reset')">
        <AppIcon name="refresh" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'

defineProps<{
  formatted: string
  color: 'green' | 'amber' | 'red'
  isCritical: boolean
  running: boolean
  time: number
  total: number
  controlsLocked?: boolean
}>()

defineEmits<{
  start: []
  pause: []
  reset: []
}>()
</script>

<style scoped>
.timer-panel {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.timer-display {
  min-width: 7.2rem;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 2rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.timer-green .timer-display { color: var(--success); }
.timer-amber .timer-display { color: var(--warning); }
.timer-red .timer-display { color: var(--danger); }

.timer-critical {
  animation: timerPulse 1s ease-in-out infinite;
}

.timer-controls {
  display: flex;
  gap: 0.35rem;
}

.timer-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-soft);
  color: var(--text-secondary);
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease, transform 140ms ease;
}

.timer-btn:hover {
  border-color: rgba(124, 140, 255, 0.32);
  background: rgba(124, 140, 255, 0.12);
  color: var(--text-primary);
  transform: translateY(-1px);
}

.timer-btn:disabled {
  cursor: not-allowed;
  opacity: 0.35;
  transform: none;
}

.timer-btn svg {
  width: 1rem;
  height: 1rem;
}
</style>
