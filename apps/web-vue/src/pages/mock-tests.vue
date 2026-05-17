<template>
  <div class="mock-page">
    <h2 class="text-2xl font-semibold mb">全真模考</h2>
    <p class="text-sm text-muted mb-lg">模拟真实 IELTS Academic 考试流程：听力 → 阅读 → 写作 → 口语。严格计时，不可暂停。</p>

    <!-- Test info -->
    <div class="mock-info-grid">
      <div class="card mock-info-card">
        <div class="mic-header">
          <span class="mic-icon">🎧</span>
          <span class="mic-title">听力</span>
          <span class="mic-time">30 分钟</span>
        </div>
        <p class="text-xs text-muted">4 个 Section · 40 道题 · 单次播放</p>
      </div>
      <div class="card mock-info-card">
        <div class="mic-header">
          <span class="mic-icon">📖</span>
          <span class="mic-title">阅读</span>
          <span class="mic-time">60 分钟</span>
        </div>
        <p class="text-xs text-muted">3 篇 Passage · 40 道题 · 无额外誊写时间</p>
      </div>
      <div class="card mock-info-card">
        <div class="mic-header">
          <span class="mic-icon">✍️</span>
          <span class="mic-title">写作</span>
          <span class="mic-time">60 分钟</span>
        </div>
        <p class="text-xs text-muted">Task 1 (20min) + Task 2 (40min) · 共 400+ 词</p>
      </div>
      <div class="card mock-info-card">
        <div class="mic-header">
          <span class="mic-icon">🎤</span>
          <span class="mic-title">口语</span>
          <span class="mic-time">11-14 分钟</span>
        </div>
        <p class="text-xs text-muted">Part 1 · 2 · 3 · 面对面/视频</p>
      </div>
    </div>

    <!-- Previous results -->
    <div v-if="results.length > 0" class="card">
      <h3 class="font-semibold mb">历史模考成绩</h3>
      <div class="results-table">
        <div class="rt-header">
          <span>日期</span><span>听力</span><span>阅读</span><span>写作</span><span>口语</span><span>总分</span>
        </div>
        <div v-for="r in results" :key="r.id" class="rt-row">
          <span>{{ r.date }}</span>
          <span :style="{ color: skillColor('L') }">{{ r.scores.L.toFixed(1) }}</span>
          <span :style="{ color: skillColor('R') }">{{ r.scores.R.toFixed(1) }}</span>
          <span :style="{ color: skillColor('W') }">{{ r.scores.W.toFixed(1) }}</span>
          <span :style="{ color: skillColor('S') }">{{ r.scores.S.toFixed(1) }}</span>
          <span class="rt-overall">{{ r.scores.overall.toFixed(1) }}</span>
        </div>
      </div>
    </div>

    <!-- Start button -->
    <div class="mock-start-area">
      <div v-if="!isStarted" class="card text-center">
        <h3 class="font-semibold mb">准备开始模考</h3>
        <p class="text-sm text-muted mb">请确保有 3 小时不被打扰的时间。考试一旦开始不能暂停。</p>
        <button class="btn btn-start" @click="startMock">开始全真模考</button>
      </div>
      <div v-else class="card mock-running">
        <h3 class="font-semibold">模考进行中</h3>
        <div class="mock-sections">
          <div v-for="(sec, i) in sections" :key="sec.name" class="mock-section-item" :class="{ active: currentSection === i, done: currentSection > i }">
            <span class="ms-status">{{ currentSection > i ? '✅' : currentSection === i ? '▶' : '○' }}</span>
            <span class="ms-name">{{ sec.name }}</span>
            <span class="ms-time">{{ sec.time }}</span>
          </div>
        </div>
        <p class="text-sm text-muted text-center mt">请依次完成各科练习页面中的题目，完成后返回此页面提交。</p>
        <button class="btn" @click="completeMock">完成模考 · 查看成绩</button>
      </div>
    </div>

    <!-- Mock report -->
    <div v-if="showReport" class="card report-card">
      <h3 class="font-semibold mb">📊 模考报告</h3>
      <div class="report-overall">
        <span class="ro-score">{{ latestResult?.scores.overall.toFixed(1) }}</span>
        <span class="ro-label">预测总分</span>
      </div>
      <div class="report-skills">
        <div v-for="sk in skillKeys" :key="sk" class="report-skill">
          <span class="rs-label">{{ skillLabel(sk) }}</span>
          <div class="rs-bar-track"><div class="rs-bar-fill" :style="{ width: ((latestResult?.scores[sk] || 0) / 9 * 100) + '%', background: skillColor(sk) }"></div></div>
          <span class="rs-score">{{ latestResult?.scores[sk].toFixed(1) }}</span>
        </div>
      </div>
      <div class="report-weaknesses" v-if="latestResult">
        <span class="text-sm font-semibold">主要弱项：</span>
        <span class="text-sm text-muted">{{ weaknesses }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SkillScores, SkillKey } from '@/types'
import { SKILL_LABELS, SKILL_COLORS } from '@/types'

interface MockResult {
  id: number
  date: string
  scores: SkillScores
  weaknesses: string[]
}

const isStarted = ref(false)
const currentSection = ref(0)
const showReport = ref(false)

const skillKeys: SkillKey[] = ['L', 'R', 'W', 'S']

const sections = [
  { name: '听力', time: '30分钟' },
  { name: '阅读', time: '60分钟' },
  { name: '写作', time: '60分钟' },
  { name: '口语', time: '14分钟' },
]

const results = ref<MockResult[]>([
  {
    id: 1, date: '2026-05-07',
    scores: { L: 6.0, R: 5.5, W: 5.0, S: 5.5, overall: 5.5 },
    weaknesses: ['写作 Task 2 论证展开', '阅读 Not Given 判断'],
  },
  {
    id: 2, date: '2026-04-30',
    scores: { L: 5.5, R: 5.0, W: 5.0, S: 5.0, overall: 5.0 },
    weaknesses: ['听力 Section 4 数字', '口语 Part 2 时长不足'],
  },
])

const latestResult = computed(() => results.value[0] || null)

const weaknesses = computed(() => {
  if (!latestResult.value) return ''
  return latestResult.value.weaknesses.join(' · ')
})

function skillLabel(k: SkillKey): string { return SKILL_LABELS[k] }
function skillColor(k: SkillKey): string { return SKILL_COLORS[k] }

function startMock() {
  isStarted.value = true
  currentSection.value = 0
  showReport.value = false
}

function completeMock() {
  isStarted.value = false
  const previousScores = latestResult.value?.scores
  const newResult: MockResult = {
    id: Date.now(),
    date: new Date().toISOString().split('T')[0],
    scores: {
      L: nextBandScore(previousScores?.L ?? 6.0, 0.5),
      R: nextBandScore(previousScores?.R ?? 5.5, 0.5),
      W: nextBandScore(previousScores?.W ?? 5.5, 0.5),
      S: nextBandScore(previousScores?.S ?? 5.5, 0.5),
      overall: 0,
    },
    weaknesses: ['写作 Task 2 论证展开', '阅读 Not Given 判断失误'],
  }
  newResult.scores.overall = Math.round(
    (newResult.scores.L + newResult.scores.R + newResult.scores.W + newResult.scores.S) / 4 * 2
  ) / 2
  results.value.unshift(newResult)
  showReport.value = true
}

function nextBandScore(score: number, delta: number): number {
  return Math.min(9, Math.round((score + delta) * 2) / 2)
}
</script>

<style scoped>
.mb { margin-bottom: 0.75rem; }
.mb-lg { margin-bottom: 1.5rem; }
.mt { margin-top: 0.75rem; }
.text-center { text-align: center; }

.mock-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-bottom: 1.5rem; }
.mic-header { display: flex; flex-direction: column; gap: 0.25rem; margin-bottom: 0.5rem; }
.mic-icon { font-size: 2rem; }
.mic-title { font-weight: 600; }
.mic-time { font-family: var(--font-mono); font-size: 0.8125rem; color: var(--color-primary-light); }

/* Results */
.results-table { font-size: 0.8125rem; }
.rt-header, .rt-row { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr 1fr 1fr; padding: 0.5rem; gap: 0.5rem; }
.rt-header { font-weight: 600; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); font-size: 0.75rem; }
.rt-row { border-bottom: 1px solid var(--color-border); }
.rt-row:last-child { border-bottom: none; }
.rt-overall { font-weight: 700; color: var(--color-primary-light); font-family: var(--font-mono); }

/* Start area */
.mock-start-area { margin-top: 1.5rem; }
.btn-start { padding: 1rem 3rem; font-size: 1.125rem; background: var(--color-red); }
.btn-start:hover { background: #f56565; }

.mock-running { text-align: center; }
.mock-sections { display: flex; gap: 0.75rem; margin: 1rem 0; justify-content: center; }
.mock-section-item { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 0.75rem; border-radius: var(--radius-sm); background: var(--color-surface-2); opacity: 0.4; min-width: 80px; }
.mock-section-item.active { opacity: 1; border: 1px solid var(--color-primary); }
.mock-section-item.done { opacity: 1; border: 1px solid var(--color-green); }
.ms-status { font-size: 0.75rem; }
.ms-name { font-weight: 600; font-size: 0.8125rem; }
.ms-time { font-size: 0.6875rem; color: var(--color-text-muted); }

/* Report */
.report-card { margin-top: 1.5rem; }
.report-overall { text-align: center; margin-bottom: 1rem; }
.ro-score { font-family: var(--font-display); font-size: 3rem; background: linear-gradient(135deg, var(--color-primary), var(--color-green)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.ro-label { display: block; font-size: 0.75rem; color: var(--color-text-muted); }
.report-skills { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem; }
.report-skill { display: flex; align-items: center; gap: 0.75rem; }
.rs-label { width: 40px; font-size: 0.75rem; font-weight: 600; }
.rs-bar-track { flex: 1; height: 8px; background: var(--color-border); border-radius: 4px; overflow: hidden; }
.rs-bar-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }
.rs-score { font-family: var(--font-mono); font-size: 0.875rem; font-weight: 600; width: 30px; text-align: right; }
.report-weaknesses { padding: 0.75rem; background: var(--color-surface-2); border-radius: var(--radius-sm); }

@media (max-width: 768px) {
  .mock-info-grid { grid-template-columns: repeat(2, 1fr); }
  .mock-sections { flex-wrap: wrap; }
}
</style>
