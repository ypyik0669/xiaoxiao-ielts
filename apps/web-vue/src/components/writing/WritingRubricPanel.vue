<template>
  <div class="card rubric-panel" v-if="rubric">
    <h3 class="rubric-title">评分反馈</h3>
    <div class="rubric-overall">
      <span class="rubric-score">{{ rubric.predictedScore.toFixed(1) }}</span>
      <span class="text-sm text-muted">预测写作分</span>
    </div>

    <div v-for="dim in dimensions" :key="dim.key" class="rubric-dim">
      <div class="dim-header">
        <span class="dim-label">{{ dim.label }}</span>
        <span class="dim-score">{{ (rubric as any)[dim.key].score.toFixed(1) }}</span>
      </div>
      <div class="dim-bar-track">
        <div
          class="dim-bar-fill"
          :style="{ width: ((rubric as any)[dim.key].score / 9) * 100 + '%', background: dim.color }"
        ></div>
      </div>
      <div class="dim-tags">
        <span v-for="tag in (rubric as any)[dim.key].tags" :key="tag" class="dim-tag" :class="dim.tagClass">
          {{ tag }}
        </span>
      </div>
      <p class="dim-suggestion">{{ (rubric as any)[dim.key].suggestion }}</p>
    </div>

    <div class="rubric-priority">
      <span class="priority-label">🎯 最优先修复</span>
      <p>{{ rubric.topPriority }}</p>
    </div>

    <button class="btn error-log-btn" @click="$emit('saveErrorLog')">
      记录到错误日志
    </button>
  </div>
  <div v-else class="card rubric-empty">
    <p class="text-sm text-muted">提交一稿后将在此显示 AI 评分反馈</p>
  </div>
</template>

<script setup lang="ts">
import type { RubricResult, RubricDimension } from '@/types'

defineProps<{
  rubric: RubricResult | null
}>()

defineEmits<{
  saveErrorLog: []
}>()

const dimensions: {
  key: string
  label: string
  color: string
  tagClass: string
}[] = [
  { key: 'TR', label: '任务回应 TR', color: '#5b9cf0', tagClass: 'tag-L' },
  { key: 'CC', label: '连贯衔接 CC', color: '#a05bf0', tagClass: 'tag-R' },
  { key: 'LR', label: '词汇资源 LR', color: '#f0a05b', tagClass: 'tag-W' },
  { key: 'GRA', label: '语法范围 GRA', color: '#5bf0b4', tagClass: 'tag-S' },
]
</script>

<style scoped>
.rubric-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.rubric-title {
  font-size: 1rem;
  font-weight: 600;
}

.rubric-overall {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.75rem;
  background: var(--color-surface-2);
  border-radius: var(--radius-sm);
}

.rubric-score {
  font-family: var(--font-display);
  font-size: 2rem;
  line-height: 1;
  background: linear-gradient(135deg, var(--color-primary), var(--color-amber));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.rubric-dim {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
}

.rubric-dim:last-of-type { border-bottom: none; }

.dim-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.375rem;
}

.dim-label {
  font-size: 0.8125rem;
  font-weight: 600;
}

.dim-score {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-primary-light);
}

.dim-bar-track {
  height: 6px;
  background: var(--color-border);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.375rem;
}

.dim-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}

.dim-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.375rem;
}

.dim-tag {
  font-size: 0.6875rem;
  padding: 2px 6px;
  border-radius: 3px;
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
}

.tag-L { border-left: 2px solid #5b9cf0; }
.tag-R { border-left: 2px solid #a05bf0; }
.tag-W { border-left: 2px solid #f0a05b; }
.tag-S { border-left: 2px solid #5bf0b4; }

.dim-suggestion {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.rubric-priority {
  padding: 0.75rem;
  background: rgba(240, 180, 41, 0.08);
  border: 1px solid rgba(240, 180, 41, 0.2);
  border-radius: var(--radius-sm);
}

.priority-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-amber);
}

.rubric-priority p {
  font-size: 0.8125rem;
  margin-top: 0.25rem;
  color: var(--color-text-secondary);
}

.error-log-btn {
  width: 100%;
  margin-top: 0.5rem;
}

.rubric-empty {
  text-align: center;
  padding: 2rem;
}
</style>
