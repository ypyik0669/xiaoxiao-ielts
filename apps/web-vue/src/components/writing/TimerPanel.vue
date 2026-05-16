<template>
  <div class="timer-panel" :class="`timer-${color}`">
    <div class="timer-display" :class="{ 'timer-critical': isCritical }">
      {{ formatted }}
    </div>
    <div class="timer-controls">
      <button v-if="!running" class="timer-btn" @click="$emit('start')" :disabled="time <= 0 && time !== total">
        ▶
      </button>
      <button v-else class="timer-btn" @click="$emit('pause')">
        ⏸
      </button>
      <button class="timer-btn" @click="$emit('reset')">
        ↺
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  formatted: string
  color: 'green' | 'amber' | 'red'
  isCritical: boolean
  running: boolean
  time: number
  total: number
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
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.timer-green { border-color: var(--color-green); }
.timer-amber { border-color: var(--color-amber); }
.timer-red { border-color: var(--color-red); }

.timer-display {
  font-family: var(--font-mono);
  font-size: 2.25rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 2px;
  line-height: 1;
}

.timer-green .timer-display { color: var(--color-green); }
.timer-amber .timer-display { color: var(--color-amber); }
.timer-red .timer-display { color: var(--color-red); }

.timer-critical {
  animation: timerPulse 1s ease-in-out infinite;
}

.timer-controls {
  display: flex;
  gap: 0.25rem;
  margin-left: auto;
}

.timer-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  transition: all 0.15s;
}

.timer-btn:hover {
  background: var(--color-surface-2);
  color: var(--color-text);
  border-color: var(--color-text-muted);
}

.timer-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
