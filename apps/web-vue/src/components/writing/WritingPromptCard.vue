<template>
  <div class="card prompt-card">
    <div class="prompt-header">
      <span class="prompt-type-badge">{{ typeLabel }}</span>
      <span class="text-sm text-muted">{{ prompt.timeLimitMin }} 分钟</span>
    </div>
    <h2 class="prompt-title">{{ prompt.title }}</h2>
    <p class="prompt-question">{{ prompt.prompt }}</p>
    <div v-if="showChecklist && prompt.checkpoints.length" class="prompt-checklist">
      <div class="checklist-title">检查清单</div>
      <label v-for="(item, i) in prompt.checkpoints" :key="i" class="checklist-item">
        <input type="checkbox" v-model="checks[i]" class="checklist-box" />
        <span>{{ item }}</span>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { WritingPrompt } from '@/stores/writing'

const props = defineProps<{
  prompt: WritingPrompt
  showChecklist?: boolean
}>()

const typeLabel = computed(() =>
  props.prompt.type === 'task2' ? 'Task 2 · 议论文' : 'Task 1 · 图表作文'
)

const checks = ref(props.prompt.checkpoints.map(() => false))
</script>

<style scoped>
.prompt-card {
  background: linear-gradient(135deg, var(--color-surface), var(--color-surface-2));
}

.prompt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.prompt-type-badge {
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--color-primary-light);
  background: rgba(99, 102, 241, 0.15);
  padding: 2px 8px;
  border-radius: 4px;
}

.prompt-title {
  font-family: var(--font-body);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.5;
  color: var(--color-text);
  margin-bottom: 0.5rem;
}

.prompt-question {
  font-size: 0.9375rem;
  color: var(--color-primary-light);
  margin-bottom: 0.75rem;
}

.prompt-checklist {
  border-top: 1px solid var(--color-border);
  padding-top: 0.75rem;
}

.checklist-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.5rem;
}

.checklist-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
  padding: 0.25rem 0;
  cursor: pointer;
}

.checklist-box {
  accent-color: var(--color-primary);
  width: 16px;
  height: 16px;
}
</style>
