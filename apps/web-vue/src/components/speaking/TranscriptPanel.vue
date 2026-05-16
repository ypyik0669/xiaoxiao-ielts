<template>
  <div class="card transcript-card" v-if="transcript">
    <h3 class="font-semibold mb">录音转写</h3>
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
  // Simple regex to split on filler words and pauses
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
.mb { margin-bottom: 0.75rem; }

.transcript-text {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.8;
  color: var(--color-text-secondary);
  background: var(--color-surface-2);
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  margin-bottom: 0.75rem;
  max-height: 300px;
  overflow-y: auto;
  white-space: pre-wrap;
}

.filler-highlight {
  background: rgba(245, 158, 11, 0.3);
  color: var(--color-amber);
  padding: 1px 3px;
  border-radius: 2px;
}

.pause-marker {
  color: var(--color-text-muted);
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
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text);
}

.ts-label {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}
</style>
