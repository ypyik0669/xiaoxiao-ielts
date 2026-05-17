<template>
  <div class="card history-card" v-if="history.length > 0">
    <h2>历史录音</h2>
    <div class="history-list">
      <div v-for="rec in history" :key="rec.id" class="history-item">
        <div class="hi-main">
          <span class="status-pill">Part {{ rec.part }}</span>
          <span class="hi-topic">{{ rec.topic }}</span>
        </div>
        <div class="hi-meta">
          <span>{{ rec.date }}</span>
          <span>{{ formatDuration(rec.durationSec) }}</span>
          <span>{{ rec.fillerCount }} filler</span>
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
.history-card h2 {
  margin-bottom: 0.75rem;
  font-size: 1rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.history-item:last-child {
  border-bottom: none;
}

.hi-main {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.hi-topic {
  color: var(--text-primary);
  font-size: 0.875rem;
}

.hi-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.hi-meta span:nth-child(2) {
  font-family: var(--font-mono);
}

.hi-meta span:last-child {
  color: var(--warning);
}

@media (max-width: 768px) {
  .history-item {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
