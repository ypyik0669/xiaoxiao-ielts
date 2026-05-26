<template>
  <div class="hero-panel prompt-card">
    <div class="prompt-header">
      <span class="status-pill primary">{{ typeLabel }}</span>
      <span class="status-pill">{{ prompt.timeLimitMin }} 分钟</span>
    </div>
    <h2 class="prompt-title">{{ prompt.title }}</h2>
    <p class="prompt-question">{{ prompt.prompt }}</p>

    <div v-if="showChecklist && prompt.checkpoints.length" class="prompt-checklist">
      <div class="checklist-title">检查清单</div>
      <label v-for="(item, i) in prompt.checkpoints" :key="i" class="checklist-item">
        <input v-model="checks[i]" type="checkbox" class="checklist-box" />
        <span>{{ item }}</span>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { WritingPrompt } from '@/stores/writing'

const props = defineProps<{
  prompt: WritingPrompt
  showChecklist?: boolean
}>()

const typeLabel = computed(() =>
  props.prompt.type === 'task2' ? 'Task 2 · 议论文' : 'Task 1 · 图表作文'
)

const checks = ref(props.prompt.checkpoints.map(() => false))

watch(
  () => props.prompt.id,
  () => {
    checks.value = props.prompt.checkpoints.map(() => false)
  }
)
</script>

<style scoped>
.prompt-card {
  padding: 1.25rem;
}

.prompt-card > * {
  position: relative;
  z-index: 1;
}

.prompt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.prompt-title {
  max-width: 920px;
  color: var(--text-primary);
  font-size: clamp(1.15rem, 1.6vw, 1.45rem);
  font-weight: 700;
  line-height: 1.45;
}

.prompt-question {
  max-width: 900px;
  margin-top: 0.55rem;
  color: var(--primary-hover);
  font-size: 0.95rem;
}

.prompt-checklist {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-subtle);
}

.checklist-title {
  grid-column: 1 / -1;
  color: var(--text-secondary);
  font-size: 0.8125rem;
  font-weight: 650;
}

.checklist-item {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 0.875rem;
}

.checklist-box {
  width: 16px;
  height: 16px;
  accent-color: var(--primary);
}

@media (max-width: 768px) {
  .prompt-checklist {
    grid-template-columns: 1fr;
  }
}
</style>
