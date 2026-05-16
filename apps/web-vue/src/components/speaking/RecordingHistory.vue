<template>
  <div class="card" v-if="history.length > 0">
    <h3 class="font-semibold mb">历史录音</h3>
    <div class="history-list">
      <div v-for="rec in history" :key="rec.id" class="history-item">
        <div class="hi-main">
          <span class="hi-part">Part {{ rec.part }}</span>
          <span class="hi-topic">{{ rec.topic }}</span>
        </div>
        <div class="hi-meta">
          <span class="hi-date">{{ rec.date }}</span>
          <span class="hi-duration">{{ formatDuration(rec.durationSec) }}</span>
          <span class="hi-fillers">{{ rec.fillerCount }} filler</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  history: {
    id: string
    date: string
    part: number
    topic: string
    durationSec: number
    fillerCount: number
  }[]
}>()

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
</script>

<style scoped>
.mb { margin-bottom: 0.75rem; }

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.625rem 0.75rem;
  background: var(--color-surface-2);
  border-radius: var(--radius-sm);
  transition: background 0.15s;
}

.history-item:hover {
  background: var(--color-border);
}

.hi-main {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.hi-part {
  font-size: 0.6875rem;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 3px;
  background: rgba(99, 102, 241, 0.15);
  color: var(--color-primary-light);
}

.hi-topic {
  font-size: 0.8125rem;
  color: var(--color-text);
}

.hi-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.6875rem;
  color: var(--color-text-muted);
}

.hi-duration {
  font-family: var(--font-mono);
}

.hi-fillers {
  color: var(--color-amber);
}

@media (max-width: 768px) {
  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.375rem;
  }
}
</style>
