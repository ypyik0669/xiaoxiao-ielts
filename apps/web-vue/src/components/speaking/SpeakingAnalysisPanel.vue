<template>
  <div class="card analysis-loading" v-if="isScoring">
    <div class="analysis-loading-head">
      <span class="loading-dot"></span>
      <strong>{{ scoringStage }}</strong>
    </div>
    <p>已等待 {{ elapsedSeconds }} 秒，正在用真实录音评分。</p>
  </div>

  <div class="card analysis-card" v-else-if="analysis && rubric">
    <div class="analysis-title-row">
      <h2>本次分析</h2>
      <span class="band-pill">{{ rubric.predictedScore.toFixed(1) }}</span>
    </div>

    <div v-if="rubric.examinerSummary || rubric.bandRationale" class="speaking-summary">
      <strong>考官判断</strong>
      <p>{{ rubric.examinerSummary }}</p>
      <p v-if="rubric.bandRationale">{{ rubric.bandRationale }}</p>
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

    <div class="analysis-grid">
      <div class="analysis-item" :class="wpmStatus">
        <span>语速</span>
        <strong>{{ analysis.wordsPerMinute }}</strong>
        <em>词/分钟</em>
      </div>
      <div class="analysis-item" :class="timeStatus">
        <span>说话时长</span>
        <strong>{{ formatTime(analysis.speakingTimeSec) }}</strong>
      </div>
      <div class="analysis-item" :class="fillerStatus">
        <span>Filler 词</span>
        <strong>{{ (analysis.fillerRatio * 100).toFixed(1) }}%</strong>
      </div>
      <div class="analysis-item warning">
        <span>停顿次数</span>
        <strong>{{ rubric.pauseCount }}</strong>
      </div>
    </div>

    <div v-if="analysis.fillerWords.length" class="filler-breakdown">
      <div class="fb-title">填充词分布</div>
      <div class="fb-list">
        <span v-for="fw in analysis.fillerWords" :key="fw.word" class="fb-tag">
          "{{ fw.word }}" x{{ fw.count }}
        </span>
      </div>
    </div>

    <div class="speaking-rubric">
      <div v-for="dim in rubricDimensions" :key="dim.key" class="rubric-row">
        <div class="rubric-row-head">
          <span>{{ dim.label }}</span>
          <strong>{{ rubric[dim.key].score.toFixed(1) }}</strong>
        </div>
        <div class="rubric-tags">
          <span v-for="tag in rubric[dim.key].tags" :key="tag">{{ tag }}</span>
        </div>
        <p>{{ rubric[dim.key].suggestion }}</p>
      </div>
    </div>

    <div class="rubric-priority">
      <span>最优先改进</span>
      <p>{{ rubric.topPriority }}</p>
    </div>

    <div v-if="rubric.evidence?.length" class="speaking-evidence">
      <strong>证据点</strong>
      <div v-for="item in rubric.evidence" :key="`${item.dimension}-${item.issue}`" class="evidence-item">
        <span class="status-pill">{{ item.dimension }}</span>
        <p>{{ item.issue }}</p>
        <small v-if="item.excerpt">“{{ item.excerpt }}”</small>
        <em>{{ item.fix }}</em>
      </div>
    </div>

    <div v-if="rubric.nextDrills?.length" class="speaking-drills">
      <strong>下一次训练</strong>
      <ol>
        <li v-for="drill in rubric.nextDrills" :key="drill">{{ drill }}</li>
      </ol>
    </div>

    <button class="btn btn-secondary" @click="$emit('retake')">重录以改进</button>
  </div>

  <div v-else class="card analysis-empty">
    <p v-if="error" class="analysis-error">{{ error }}</p>
    <p v-else>完成录音后将显示 AI 评分、停顿、语速和优先改进项。</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SpeakingAnalysis, SpeakingRubricResult } from '@/types'

type SpeakingRubricKey = 'FC' | 'LR' | 'GRA' | 'P'

const props = defineProps<{
  analysis: SpeakingAnalysis | null
  rubric: SpeakingRubricResult | null
  isScoring: boolean
  scoringStage: string
  elapsedSeconds: number
  error: string | null
}>()

defineEmits<{ retake: [] }>()

const rubricDimensions: { key: SpeakingRubricKey; label: string }[] = [
  { key: 'FC', label: '流利度与连贯性 FC' },
  { key: 'LR', label: '词汇资源 LR' },
  { key: 'GRA', label: '语法范围与准确性 GRA' },
  { key: 'P', label: '发音 P' },
]

const confidenceText = {
  low: '低',
  medium: '中',
  high: '高',
}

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
  gap: 1rem;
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

.analysis-title-row h2 {
  font-size: 1rem;
}

.analysis-loading p,
.analysis-empty p {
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

.band-pill {
  padding: 0.18rem 0.55rem;
  border: 1px solid rgba(77, 186, 140, 0.28);
  border-radius: 999px;
  background: rgba(77, 186, 140, 0.1);
  color: var(--success);
  font-size: 0.8125rem;
  font-weight: 700;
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

.analysis-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.analysis-item {
  padding: 0.8rem;
  border: 1px solid var(--border-subtle);
  border-left-width: 3px;
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.analysis-item.good { border-left-color: var(--success); }
.analysis-item.warning { border-left-color: var(--warning); }

.analysis-item span {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.analysis-item strong {
  display: block;
  margin-top: 0.2rem;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 1.2rem;
}

.analysis-item em {
  color: var(--text-muted);
  font-size: 0.75rem;
  font-style: normal;
}

.fb-title {
  margin-bottom: 0.45rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
  font-weight: 650;
}

.fb-list,
.rubric-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.fb-tag,
.rubric-tags span {
  padding: 0.22rem 0.5rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.fb-tag {
  border-color: rgba(216, 154, 69, 0.22);
  color: var(--warning);
  font-family: var(--font-mono);
}

.speaking-rubric {
  display: flex;
  flex-direction: column;
}

.rubric-row {
  padding: 0.8rem 0;
  border-top: 1px solid var(--border-subtle);
}

.rubric-row-head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.45rem;
  font-size: 0.875rem;
  font-weight: 650;
}

.rubric-row-head strong {
  color: var(--primary-hover);
  font-family: var(--font-mono);
}

.rubric-tags {
  margin-bottom: 0.45rem;
}

.rubric-row p,
.rubric-priority p {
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
  display: block;
  margin-bottom: 0.35rem;
  color: var(--warning);
  font-size: 0.8125rem;
  font-weight: 700;
}

.speaking-summary,
.limiting-features,
.speaking-evidence,
.speaking-drills {
  padding: 0.9rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.028);
}

.speaking-summary strong,
.limiting-features strong,
.speaking-evidence strong,
.speaking-drills strong {
  color: var(--text-primary);
  font-size: 0.875rem;
}

.speaking-summary p {
  margin-top: 0.45rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
  line-height: 1.55;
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

.speaking-drills ol {
  margin: 0.6rem 0 0;
  padding-left: 1.2rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
  line-height: 1.65;
}

.analysis-empty {
  text-align: center;
}

.analysis-error {
  color: var(--danger) !important;
}

@keyframes loadingPulse {
  0% { box-shadow: 0 0 0 0 rgba(124, 140, 255, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(124, 140, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(124, 140, 255, 0); }
}
</style>
