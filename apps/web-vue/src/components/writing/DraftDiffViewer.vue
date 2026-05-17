<template>
  <div class="card diff-panel" v-if="draft1 && draft2">
    <h2>一稿 vs 二稿对比</h2>
    <div class="diff-stats">
      <div class="diff-stat">
        <span class="diff-stat-value">{{ stat.addedWords }}</span>
        <span>新增词数</span>
      </div>
      <div class="diff-stat">
        <span class="diff-stat-value">{{ stat.removedWords }}</span>
        <span>删除词数</span>
      </div>
      <div class="diff-stat">
        <span class="diff-stat-value">{{ stat.wc1 }} -> {{ stat.wc2 }}</span>
        <span>字数变化</span>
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
.diff-panel h2 {
  margin-bottom: 0.9rem;
  font-size: 1rem;
}

.diff-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.diff-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.diff-stat-value {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 700;
}

.diff-stat span:last-child {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.diff-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.diff-col-label {
  margin-bottom: 0.4rem;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 650;
}

.diff-text {
  max-height: 400px;
  overflow-y: auto;
  padding: 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

@media (max-width: 768px) {
  .diff-stats,
  .diff-columns {
    grid-template-columns: 1fr;
  }
}
</style>
