<template>
  <div class="card rubric-loading" v-if="isScoring">
    <div class="rubric-loading-head">
      <span class="loading-dot"></span>
      <strong>{{ scoringStage }}</strong>
    </div>
    <p>已等待 {{ elapsedSeconds }} 秒，正在请求 AI 写作评分。</p>
    <div class="loading-steps">
      <span :class="{ active: elapsedSeconds >= 0 }">读取作文</span>
      <span :class="{ active: elapsedSeconds >= 4 }">核对四项标准</span>
      <span :class="{ active: elapsedSeconds >= 9 }">生成分项反馈</span>
      <span :class="{ active: elapsedSeconds >= 16 }">整理二稿建议</span>
    </div>
  </div>

  <div class="card rubric-panel" v-else-if="rubric">
    <div class="rubric-title-row">
      <h2>评分反馈</h2>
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
      <span>预测写作分</span>
    </div>

    <div v-if="rubric.scoreRange || rubric.confidence" class="rubric-calibration">
      <span v-if="rubric.scoreRange">可信区间 {{ rubric.scoreRange.low.toFixed(1) }}-{{ rubric.scoreRange.high.toFixed(1) }}</span>
      <span v-if="rubric.confidence">置信度 {{ confidenceText[rubric.confidence] }}</span>
    </div>

    <div v-if="rubric.limitingFeatures?.length" class="limiting-features">
      <strong>限制项</strong>
      <div
        v-for="feature in rubric.limitingFeatures"
        :key="feature.code"
        class="limiting-feature"
        :class="`severity-${feature.severity}`"
      >
        <span>{{ feature.label }}</span>
        <small>最高建议 {{ feature.maxBand.toFixed(1) }} · {{ feature.evidence }}</small>
      </div>
    </div>

    <div v-if="rubric.examinerSummary || rubric.bandRationale" class="examiner-note">
      <strong>考官判断</strong>
      <p v-if="rubric.examinerSummary">{{ rubric.examinerSummary }}</p>
      <p v-if="rubric.bandRationale">{{ rubric.bandRationale }}</p>
    </div>

    <div v-if="rubric.revisionComparison" class="revision-comparison">
      <div class="revision-header">
        <strong>二稿对比</strong>
        <span :class="`revision-${rubric.revisionComparison.direction}`">
          {{ directionText[rubric.revisionComparison.direction] }}
          <template v-if="typeof rubric.revisionComparison.scoreDelta === 'number'">
            {{ formatScoreDelta(rubric.revisionComparison.scoreDelta) }}
          </template>
        </span>
      </div>
      <p>{{ rubric.revisionComparison.summary }}</p>
      <div v-if="rubric.revisionComparison.changedCriteria.length" class="revision-criteria">
        <div
          v-for="item in rubric.revisionComparison.changedCriteria"
          :key="item.key"
          class="revision-criterion"
        >
          <span>{{ item.key }} {{ item.before.toFixed(1) }} -> {{ item.after.toFixed(1) }}</span>
          <small>{{ item.comment }}</small>
        </div>
      </div>
      <em>{{ rubric.revisionComparison.nextAction }}</em>
    </div>

    <div v-for="dim in dimensions" :key="dim.key" class="rubric-dim">
      <div class="dim-header">
        <span>{{ dim.label }}</span>
        <strong>{{ rubric[dim.key].score.toFixed(1) }}</strong>
      </div>
      <div class="dim-bar-track">
        <div
          class="dim-bar-fill"
          :style="{ width: (rubric[dim.key].score / 9) * 100 + '%', background: dim.color }"
        ></div>
      </div>
      <div class="dim-tags">
        <span v-for="tag in rubric[dim.key].tags" :key="tag" class="dim-tag">
          {{ tag }}
        </span>
      </div>
      <p class="dim-suggestion">{{ rubric[dim.key].suggestion }}</p>
    </div>

    <div class="rubric-priority">
      <span>最优先修复</span>
      <p>{{ rubric.topPriority }}</p>
    </div>

    <div v-if="rubric.evidence?.length" class="rubric-evidence">
      <strong>证据点</strong>
      <div v-for="item in rubric.evidence" :key="`${item.dimension}-${item.issue}`" class="evidence-item">
        <span class="status-pill">{{ item.dimension }}</span>
        <p>{{ item.issue }}</p>
        <small v-if="item.excerpt">“{{ item.excerpt }}”</small>
        <em>{{ item.fix }}</em>
      </div>
    </div>

    <div v-if="rubric.rewritePlan?.length" class="rewrite-plan">
      <strong>二稿步骤</strong>
      <ol>
        <li v-for="step in rubric.rewritePlan" :key="step">{{ step }}</li>
      </ol>
    </div>

    <button class="btn btn-secondary error-log-btn" @click="$emit('saveErrorLog')">
      记录到错误日志
    </button>
  </div>

  <div v-else class="card rubric-empty">
    <h2>等待评分</h2>
    <p>提交一稿后，这里会显示四维评分、关键证据和二稿优先修改项。</p>
  </div>
</template>

<script setup lang="ts">
import type { RubricResult } from '@/types'

type WritingRubricKey = 'TR' | 'CC' | 'LR' | 'GRA'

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
  key: WritingRubricKey
  label: string
  color: string
}[] = [
  { key: 'TR', label: '任务回应 TR', color: 'var(--listening)' },
  { key: 'CC', label: '连贯衔接 CC', color: 'var(--reading)' },
  { key: 'LR', label: '词汇资源 LR', color: 'var(--writing)' },
  { key: 'GRA', label: '语法范围 GRA', color: 'var(--speaking)' },
]

const confidenceText = {
  low: '低',
  medium: '中',
  high: '高',
}

const directionText: Record<NonNullable<RubricResult['revisionComparison']>['direction'], string> = {
  improved: '确实进步',
  regressed: '退步',
  mixed: '有进有退',
  unchanged: '基本不变',
}

function formatScoreDelta(value: number) {
  if (value === 0) return '0'
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}`
}
</script>

<style scoped>
.rubric-panel,
.rubric-loading {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.rubric-title-row,
.rubric-loading-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.rubric-loading-head {
  justify-content: flex-start;
}

.rubric-title-row h2,
.rubric-empty h2 {
  font-size: 1rem;
}

.rubric-loading p,
.rubric-empty p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.loading-dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 999px;
  background: var(--primary);
  animation: loadingPulse 1.5s infinite;
}

.loading-steps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.loading-steps span {
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  font-size: 0.75rem;
}

.loading-steps span.active {
  border-color: rgba(124, 140, 255, 0.32);
  background: rgba(124, 140, 255, 0.1);
  color: var(--primary-hover);
}

.rubric-source {
  max-width: min(16rem, 60%);
  overflow: hidden;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.source-ai {
  border: 1px solid rgba(77, 186, 140, 0.28);
  background: rgba(77, 186, 140, 0.1);
  color: var(--success);
}

.source-heuristic {
  border: 1px solid rgba(216, 154, 69, 0.28);
  background: rgba(216, 154, 69, 0.1);
  color: var(--warning);
}

.rubric-warning {
  padding: 0.7rem 0.75rem;
  border: 1px solid rgba(216, 154, 69, 0.22);
  border-radius: var(--radius);
  background: rgba(216, 154, 69, 0.08);
  color: var(--warning);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.rubric-overall {
  display: flex;
  align-items: baseline;
  gap: 0.65rem;
  padding: 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.rubric-score {
  color: var(--primary-hover);
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1;
}

.rubric-overall span:last-child {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.rubric-calibration {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.rubric-calibration span {
  padding: 0.32rem 0.55rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.rubric-dim {
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.rubric-dim:last-of-type {
  border-bottom: none;
}

.dim-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.45rem;
  font-size: 0.875rem;
}

.dim-header span {
  font-weight: 650;
}

.dim-header strong {
  color: var(--primary-hover);
  font-family: var(--font-mono);
}

.dim-bar-track {
  height: 6px;
  overflow: hidden;
  margin-bottom: 0.45rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}

.dim-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 360ms ease;
}

.dim-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-bottom: 0.45rem;
}

.dim-tag {
  padding: 0.18rem 0.45rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.dim-suggestion {
  color: var(--text-secondary);
  font-size: 0.8125rem;
  line-height: 1.55;
}

.rubric-priority {
  padding: 0.9rem;
  border: 1px solid rgba(216, 154, 69, 0.22);
  border-radius: var(--radius);
  background: rgba(216, 154, 69, 0.08);
}

.rubric-priority span {
  color: var(--warning);
  font-size: 0.8125rem;
  font-weight: 700;
}

.rubric-priority p {
  margin-top: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.examiner-note,
.limiting-features,
.revision-comparison,
.rubric-evidence,
.rewrite-plan {
  padding: 0.9rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.028);
}

.examiner-note strong,
.limiting-features strong,
.revision-comparison strong,
.rubric-evidence strong,
.rewrite-plan strong {
  color: var(--text-primary);
  font-size: 0.875rem;
}

.limiting-feature {
  display: grid;
  gap: 0.25rem;
  margin-top: 0.65rem;
  padding-left: 0.65rem;
  border-left: 3px solid var(--border-subtle);
}

.limiting-feature span {
  color: var(--text-primary);
  font-size: 0.875rem;
  font-weight: 650;
}

.limiting-feature small {
  color: var(--text-muted);
  font-size: 0.8125rem;
  line-height: 1.45;
}

.severity-warning { border-left-color: var(--primary); }
.severity-major { border-left-color: var(--warning); }
.severity-critical { border-left-color: var(--danger); }

.examiner-note p {
  margin-top: 0.45rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
  line-height: 1.55;
}

.revision-comparison {
  display: grid;
  gap: 0.7rem;
}

.revision-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.revision-header span {
  flex-shrink: 0;
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 750;
}

.revision-improved {
  border: 1px solid rgba(77, 186, 140, 0.3);
  background: rgba(77, 186, 140, 0.1);
  color: var(--success);
}

.revision-regressed {
  border: 1px solid rgba(239, 91, 91, 0.28);
  background: rgba(239, 91, 91, 0.1);
  color: var(--danger);
}

.revision-mixed,
.revision-unchanged {
  border: 1px solid rgba(216, 154, 69, 0.28);
  background: rgba(216, 154, 69, 0.1);
  color: var(--warning);
}

.revision-comparison p,
.revision-comparison em {
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-style: normal;
  line-height: 1.55;
}

.revision-criteria {
  display: grid;
  gap: 0.5rem;
}

.revision-criterion {
  display: grid;
  gap: 0.25rem;
  padding: 0.65rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.028);
}

.revision-criterion span {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  font-weight: 700;
}

.revision-criterion small {
  color: var(--text-muted);
  font-size: 0.8125rem;
  line-height: 1.45;
}

.evidence-item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.4rem 0.55rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.evidence-item:last-child {
  border-bottom: none;
}

.evidence-item p {
  color: var(--text-primary);
  font-size: 0.875rem;
}

.evidence-item small,
.evidence-item em {
  grid-column: 2;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-style: normal;
  line-height: 1.5;
}

.evidence-item em {
  color: var(--text-secondary);
}

.rewrite-plan ol {
  margin: 0.6rem 0 0;
  padding-left: 1.2rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
  line-height: 1.65;
}

.error-log-btn {
  width: 100%;
}

.rubric-empty {
  text-align: center;
}

@keyframes loadingPulse {
  0% { box-shadow: 0 0 0 0 rgba(124, 140, 255, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(124, 140, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(124, 140, 255, 0); }
}
</style>
