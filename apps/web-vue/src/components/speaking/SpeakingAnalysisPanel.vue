<template>
  <div class="card analysis-card" v-if="analysis">
    <h3 class="font-semibold mb">📊 本次分析</h3>

    <div class="analysis-grid">
      <div class="analysis-item" :class="wpmStatus">
        <span class="ai-label">语速</span>
        <span class="ai-value">{{ analysis.wordsPerMinute }}</span>
        <span class="ai-unit">词/分钟</span>
        <span class="ai-target">目标 120–150</span>
      </div>
      <div class="analysis-item" :class="timeStatus">
        <span class="ai-label">说话时长</span>
        <span class="ai-value">{{ formatTime(analysis.speakingTimeSec) }}</span>
        <span class="ai-target">目标 &gt;100秒</span>
      </div>
      <div class="analysis-item" :class="fillerStatus">
        <span class="ai-label">Filler 词</span>
        <span class="ai-value">{{ (analysis.fillerRatio * 100).toFixed(1) }}%</span>
        <span class="ai-target">目标 &lt;3%</span>
      </div>
      <div class="analysis-item warning">
        <span class="ai-label">停顿次数</span>
        <span class="ai-value">{{ Math.round(analysis.pauseRatio * 100) }}</span>
        <span class="ai-unit">次</span>
      </div>
    </div>

    <!-- Filler breakdown -->
    <div v-if="analysis.fillerWords.length" class="filler-breakdown">
      <div class="fb-title">填充词分布</div>
      <div class="fb-list">
        <span v-for="fw in analysis.fillerWords" :key="fw.word" class="fb-tag">
          "{{ fw.word }}" ×{{ fw.count }}
        </span>
      </div>
    </div>

    <!-- Suggestions -->
    <div class="suggestions">
      <div class="sug-title">💡 改进建议</div>
      <ul class="sug-list">
        <li>将 "um/uh" 改为短暂停顿，听起来更自信</li>
        <li>将 "you know" 改为 "As we can see" 或 "In fact"</li>
        <li>扩充连接词库：furthermore, moreover, consequently</li>
        <li v-if="analysis.wordsPerMinute < 120">尝试加快语速，多做计时练习</li>
      </ul>
    </div>

    <button class="btn" @click="$emit('retake')">🔄 重录以改进</button>
  </div>
  <div v-else class="card analysis-empty">
    <p class="text-sm text-muted">完成录音后将在此显示流利度分析</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SpeakingAnalysis } from '@/types'

const props = defineProps<{
  analysis: SpeakingAnalysis | null
}>()

defineEmits<{ retake: [] }>()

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

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}分${s}秒`
}
</script>

<style scoped>
.mb { margin-bottom: 0.75rem; }

.analysis-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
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

.ai-target {
  display: block;
  font-size: 0.625rem;
  color: var(--color-text-muted);
  margin-top: 2px;
}

/* Filler breakdown */
.filler-breakdown {
  margin-bottom: 0.75rem;
}

.fb-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: 0.375rem;
}

.fb-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.fb-tag {
  font-size: 0.6875rem;
  padding: 3px 8px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: 4px;
  color: var(--color-amber);
  font-family: var(--font-mono);
}

/* Suggestions */
.suggestions {
  margin-bottom: 0.75rem;
  padding: 0.75rem;
  background: rgba(99, 102, 241, 0.05);
  border: 1px solid rgba(99, 102, 241, 0.15);
  border-radius: var(--radius-sm);
}

.sug-title {
  font-size: 0.8125rem;
  font-weight: 600;
  margin-bottom: 0.375rem;
}

.sug-list {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  padding-left: 1rem;
}

.sug-list li {
  margin-bottom: 0.25rem;
}

.analysis-empty {
  text-align: center;
  padding: 2rem;
}
</style>
