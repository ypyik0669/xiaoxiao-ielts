<template>
  <div class="card diff-panel" v-if="draft1 && draft2">
    <h3 class="font-semibold mb">一稿 vs 二稿 对比</h3>
    <div class="diff-stats">
      <div class="diff-stat">
        <span class="diff-stat-value">{{ stat.addedWords }}</span>
        <span class="text-xs text-muted">新增词数</span>
      </div>
      <div class="diff-stat">
        <span class="diff-stat-value">{{ stat.removedWords }}</span>
        <span class="text-xs text-muted">删除词数</span>
      </div>
      <div class="diff-stat">
        <span class="diff-stat-value">{{ stat.wc1 }} → {{ stat.wc2 }}</span>
        <span class="text-xs text-muted">字数变化</span>
      </div>
    </div>
    <div class="diff-columns">
      <div class="diff-col">
        <div class="diff-col-label">一稿</div>
        <pre class="diff-text">{{ draft1 }}</pre>
      </div>
      <div class="diff-col">
        <div class="diff-col-label">二稿</div>
        <pre class="diff-text">{{ draft2 }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  draft1: string
  draft2: string
}>()

const words1 = computed(() => props.draft1.trim().split(/\s+/).filter(Boolean))
const words2 = computed(() => props.draft2.trim().split(/\s+/).filter(Boolean))

const stat = computed(() => ({
  wc1: words1.value.length,
  wc2: words2.value.length,
  addedWords: Math.max(0, words2.value.length - words1.value.length),
  removedWords: Math.max(0, words1.value.length - words2.value.length),
}))
</script>

<style scoped>
.mb { margin-bottom: 0.75rem; }

.diff-stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.diff-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem 1rem;
  background: var(--color-surface-2);
  border-radius: var(--radius-sm);
  flex: 1;
}

.diff-stat-value {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text);
}

.diff-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.diff-col-label {
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.375rem;
}

.diff-text {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--color-text-secondary);
  white-space: pre-wrap;
  word-break: break-word;
  background: var(--color-surface-2);
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  max-height: 400px;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .diff-columns {
    grid-template-columns: 1fr;
  }
}
</style>
