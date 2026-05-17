<template>
  <div class="card analysis-loading" v-if="isScoring">
    <div class="analysis-loading-head">
      <span class="loading-dot"></span>
      <strong>{{ scoringStage }}</strong>
    </div>
    <p class="text-sm text-muted">已等待 {{ elapsedSeconds }} 秒，使用真实录音评分。</p>
  </div>

  <div class="card analysis-card" v-else-if="analysis && rubric">
    <div class="analysis-title-row">
      <h3 class="font-semibold">📊 本次分析</h3>
      <span class="band-pill">{{ rubric.predictedScore.toFixed(1) }}</span>
    </div>

    <div class="analysis-grid">
      <div class="analysis-item" :class="wpmStatus">
        <span class="ai-label">语速</span>
        <span class="ai-value">{{ analysis.wordsPerMinute }}</span>
        <span class="ai-unit">词/分钟</span>
      </div>
      <div class="analysis-item" :class="timeStatus">
        <span class="ai-label">说话时长</span>
        <span class="ai-value">{{ formatTime(analysis.speakingTimeSec) }}</span>
      </div>
      <div class="analysis-item" :class="fillerStatus">
        <span class="ai-label">Filler 词</span>
        <span class="ai-value">{{ (analysis.fillerRatio * 100).toFixed(1) }}%</span>
      </div>
      <div class="analysis-item warning">
        <span class="ai-label">停顿次数</span>
        <span class="ai-value">{{ rubric.pauseCount }}</span>
      </div>
    </div>

    <div v-if="analysis.fillerWords.length" class="filler-breakdown">
      <div class="fb-title">填充词分布</div>
      <div class="fb-list">
        <span v-for="fw in analysis.fillerWords" :key="fw.word" class="fb-tag">
          "{{ fw.word }}" ×{{ fw.count }}
        </span>
      </div>
    </div>

    <div class="speaking-rubric">
      <div v-for="dim in rubricDimensions" :key="dim.key" class="rubric-row">
        <div class="rubric-row-head">
          <span>{{ dim.label }}</span>
          <strong>{{ (rubric as any)[dim.key].score.toFixed(1) }}</strong>
        </div>
        <div class="rubric-tags">
          <span v-for="tag in (rubric as any)[dim.key].tags" :key="tag">{{ tag }}</span>
        </div>
        <p>{{ (rubric as any)[dim.key].suggestion }}</p>
      </div>
    </div>

    <div class="rubric-priority">
      <span>最优先改进</span>
      <p>{{ rubric.topPriority }}</p>
    </div>

    <button class="btn" @click="$emit('retake')">🔄 重录以改进</button>
  </div>

  <div v-else class="card analysis-empty">
    <p v-if="error" class="analysis-error text-sm">{{ error }}</p>
    <p v-else class="text-sm text-muted">完成录音后将在此显示真实 AI 评分</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SpeakingAnalysis, SpeakingRubricResult } from '@/types'

const props = defineProps<{
  analysis: SpeakingAnalysis | null
  rubric: SpeakingRubricResult | null
  isScoring: boolean
  scoringStage: string
  elapsedSeconds: number
  error: string | null
}>()

defineEmits<{ retake: [] }>()

const rubricDimensions = [
  { key: 'FC', label: '流利度与连贯性 FC' },
  { key: 'LR', label: '词汇资源 LR' },
  { key: 'GRA', label: '语法范围与准确性 GRA' },
  { key: 'P', label: '发音 P' },
]

const wpmStatus = computed(() => {
  if (!props.analysis) return ''
  return props.analysis.wordsPerMinute >= 120 ? 'good' : 'warning'
})

const timeStatus = computed(() => {
  if (!props.analysis) return ''
  return props.analysis.speakingTimeSec >= 100 ? 'good' : 'warning'
})

const fillerStatus = computed(() => {
  if (!props.analysis) return ''
  return props.analysis.fillerRatio <= 0.03 ? 'good' : 'warning'
})

function formatTime(sec: number) {
  const minutes = Math.floor(sec / 60)
  const seconds = sec % 60
  return `${minutes}分${seconds}秒`
}
</script>

<style scoped>
.analysis-loading,
.analysis-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.analysis-loading-head,
.analysis-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.analysis-loading-head {
  justify-content: flex-start;
}

.loading-dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 999px;
  background: var(--color-primary);
  animation: loadingPulse 1.5s infinite;
}

.band-pill {
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-sm);
  color: var(--color-green);
  background: rgba(91, 240, 180, 0.12);
  border: 1px solid rgba(91, 240, 180, 0.28);
  font-size: 0.75rem;
  font-weight: 700;
}

.analysis-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.analysis-item {
  padding: 0.625rem;
  background: var(--color-surface-2);
  border-radius: var(--radius-sm);
  text-align: center;
  border-left: 3px solid var(--color-border);
}

.analysis-item.good { border-left-color: var(--color-green); }
.analysis-item.warning { border-left-color: var(--color-amber); }

.ai-label {
  display: block;
  font-size: 0.6875rem;
  color: var(--color-text-muted);
  text-transform: uppercase;
}

.ai-value {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-text);
}

.ai-unit {
  font-size: 0.6875rem;
  color: var(--color-text-muted);
}

.filler-breakdown {
  margin-top: 0.25rem;
}

.fb-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: 0.375rem;
}

.fb-list,
.rubric-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.fb-tag,
.rubric-tags span {
  font-size: 0.6875rem;
  padding: 3px 8px;
  border-radius: 4px;
}

.fb-tag {
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  color: var(--color-amber);
  font-family: var(--font-mono);
}

.speaking-rubric {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.rubric-row {
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
}

.rubric-row-head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.375rem;
  font-size: 0.8125rem;
}

.rubric-tags {
  margin-bottom: 0.375rem;
}

.rubric-tags span {
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
}

.rubric-row p,
.rubric-priority p {
  color: var(--color-text-secondary);
  font-size: 0.75rem;
  line-height: 1.5;
}

.rubric-priority {
  padding: 0.75rem;
  border: 1px solid rgba(240, 180, 41, 0.2);
  border-radius: var(--radius-sm);
  background: rgba(240, 180, 41, 0.08);
}

.rubric-priority span {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--color-amber);
  font-size: 0.8125rem;
  font-weight: 600;
}

.analysis-empty {
  text-align: center;
  padding: 2rem;
}

.analysis-error {
  color: var(--color-red);
}

@keyframes loadingPulse {
  0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); }
  100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
}
</style>
