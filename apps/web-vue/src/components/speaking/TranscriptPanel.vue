<template>
  <div class="card transcript-card" v-if="transcript">
    <h2>录音转写</h2>
    <div class="transcript-text">
      <span
        v-for="(segment, i) in highlightedSegments"
        :key="i"
        :class="{ 'filler-highlight': segment.isFiller, 'pause-marker': segment.isPause }"
      >{{ segment.text }}</span>
    </div>
    <div class="transcript-stats">
      <div class="ts-stat">
        <span class="ts-value">{{ wpm }}</span>
        <span class="ts-label">词/分钟</span>
      </div>
      <div class="ts-stat">
        <span class="ts-value">{{ fillerCount }}</span>
        <span class="ts-label">填充词</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  transcript: string
  wpm: number
  fillerCount: number
}>()

const FILLER_WORDS = ['um', 'uh', 'like', 'you know', 'i mean', 'er', 'ah', '嗯', '那个', '就是']

interface Segment {
  text: string
  isFiller: boolean
  isPause: boolean
}

const highlightedSegments = computed<Segment[]>(() => {
  const text = props.transcript
  const pattern = new RegExp(
    `(${FILLER_WORDS.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}|\\.{3}|\\[pause\\])`,
    'gi'
  )
  const parts = text.split(pattern)
  return parts.map(part => ({
    text: part,
    isFiller: FILLER_WORDS.some(fw => part.toLowerCase() === fw.toLowerCase()),
    isPause: part === '...' || part === '[pause]',
  }))
})
</script>

<style scoped>
.transcript-card h2 {
  margin-bottom: 0.75rem;
  font-size: 1rem;
}

.transcript-text {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 0.85rem;
  padding: 0.85rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.8;
  white-space: pre-wrap;
}

.filler-highlight {
  padding: 1px 3px;
  border-radius: 3px;
  background: rgba(216, 154, 69, 0.2);
  color: var(--warning);
}

.pause-marker {
  color: var(--text-muted);
  font-style: italic;
}

.transcript-stats {
  display: flex;
  gap: 1rem;
}

.ts-stat {
  display: flex;
  align-items: baseline;
  gap: 0.375rem;
}

.ts-value {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 700;
}

.ts-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}
</style>
