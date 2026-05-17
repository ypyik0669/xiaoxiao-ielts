<template>
  <div class="card rubric-loading" v-if="isScoring">
    <div class="rubric-loading-head">
      <span class="loading-dot"></span>
      <strong>{{ scoringStage }}</strong>
    </div>
    <p class="text-sm text-muted">已等待 {{ elapsedSeconds }} 秒，优先使用 Gemini 评分。</p>
    <div class="loading-steps">
      <span :class="{ active: elapsedSeconds >= 0 }">读取作文</span>
      <span :class="{ active: elapsedSeconds >= 4 }">核对四项标准</span>
      <span :class="{ active: elapsedSeconds >= 9 }">生成分项反馈</span>
      <span :class="{ active: elapsedSeconds >= 16 }">整理建议</span>
    </div>
  </div>
  <div class="card rubric-panel" v-else-if="rubric">
    <div class="rubric-title-row">
      <h3 class="rubric-title">评分反馈</h3>
      <span
        class="rubric-source"
        :class="rubric.source === 'ai' ? 'source-ai' : 'source-heuristic'"
      >
        {{ rubric.source === 'ai' ? (rubric.model || rubric.provider || 'AI') : 'Heuristic' }}
      </span>
    </div>
    <p v-if="rubric.warning" class="rubric-warning">{{ rubric.warning }}</p>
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
    <p class="text-sm text-muted">提交一稿后将在此显示评分反馈</p>
  </div>
</template>

<script setup lang="ts">
import type { RubricResult } from '@/types'

withDefaults(defineProps<{
  rubric: RubricResult | null
  isScoring?: boolean
  scoringStage?: string
  elapsedSeconds?: number
}>(), {
  isScoring: false,
  scoringStage: '',
  elapsedSeconds: 0,
})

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

.rubric-loading {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.rubric-loading-head {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.loading-dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 999px;
  background: var(--color-primary);
  box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4);
  animation: loadingPulse 1.5s infinite;
}

.loading-steps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.loading-steps span {
  padding: 0.5rem 0.625rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

.loading-steps span.active {
  border-color: rgba(99, 102, 241, 0.35);
  color: var(--color-primary-light);
  background: rgba(99, 102, 241, 0.08);
}

@keyframes loadingPulse {
  0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); }
  100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
}

.rubric-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.rubric-source {
  max-width: min(16rem, 60%);
  overflow: hidden;
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-sm);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.source-ai {
  color: var(--color-green);
  background: rgba(91, 240, 180, 0.12);
  border: 1px solid rgba(91, 240, 180, 0.28);
}

.source-heuristic {
  color: var(--color-amber);
  background: rgba(240, 180, 41, 0.10);
  border: 1px solid rgba(240, 180, 41, 0.24);
}

.rubric-warning {
  padding: 0.625rem 0.75rem;
  border-radius: var(--radius-sm);
  background: rgba(240, 180, 41, 0.08);
  border: 1px solid rgba(240, 180, 41, 0.2);
  color: var(--color-amber);
  font-size: 0.75rem;
  line-height: 1.5;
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
