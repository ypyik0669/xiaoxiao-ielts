<template>
  <div class="mock-page page-shell">
    <header class="page-header">
      <div>
        <p class="page-kicker">全真模考</p>
        <h1 class="page-title">全真模考</h1>
        <p class="page-subtitle">按 IELTS Academic 流程完成听力、阅读、写作和口语。严格计时，结果用于定位下一轮弱项。</p>
      </div>
      <button class="btn" @click="startMock">开始全真模考</button>
    </header>

    <section class="mock-hero hero-panel">
      <div class="mock-copy">
        <span class="status-pill primary">预计 164 分钟</span>
        <h2>一次完整模考，确认她离目标分数还差哪里。</h2>
        <p>建议在上午或周末连续完成。开始后不要暂停，把它当成真实考试节奏。</p>
      </div>
      <div class="rules-panel">
        <div><span>规则</span><strong>严格计时</strong></div>
        <div><span>顺序</span><strong>L / R / W / S</strong></div>
        <div><span>输出</span><strong>总分 + 弱项</strong></div>
      </div>
    </section>

    <section class="mock-info-grid">
      <article v-for="module in modules" :key="module.name" class="card mock-info-card">
        <div class="mic-header">
          <span class="module-index">{{ module.index }}</span>
          <div>
            <span class="mic-title">{{ module.name }}</span>
            <p>{{ module.desc }}</p>
          </div>
          <span class="mic-time">{{ module.time }}</span>
        </div>
      </article>
    </section>

    <section class="mock-content-grid">
      <div class="card">
        <h3 class="section-title">历史模考成绩</h3>
        <div class="results-table">
          <div class="rt-header">
            <span>日期</span><span>听力</span><span>阅读</span><span>写作</span><span>口语</span><span>总分</span>
          </div>
          <div v-for="r in results" :key="r.id" class="rt-row">
            <span>{{ r.date }}</span>
            <span>{{ r.scores.L.toFixed(1) }}</span>
            <span>{{ r.scores.R.toFixed(1) }}</span>
            <span>{{ r.scores.W.toFixed(1) }}</span>
            <span>{{ r.scores.S.toFixed(1) }}</span>
            <span class="rt-overall">{{ r.scores.overall.toFixed(1) }}</span>
          </div>
        </div>
      </div>

      <aside class="right-rail">
        <div v-if="!isStarted" class="card start-card">
          <h3 class="section-title">开始前确认</h3>
          <p>请确保有连续 3 小时，不切换到练习页外的内容。</p>
          <button class="btn" @click="startMock">开始模考</button>
        </div>
        <div v-else class="card mock-running">
          <h3 class="section-title">模考进行中</h3>
          <div class="mock-sections">
            <div v-for="(sec, i) in sections" :key="sec.name" class="mock-section-item" :class="{ active: currentSection === i, done: currentSection > i }">
              <span class="ms-status">{{ currentSection > i ? 'Done' : currentSection === i ? 'Now' : 'Next' }}</span>
              <span class="ms-name">{{ sec.name }}</span>
              <span class="ms-time">{{ sec.time }}</span>
            </div>
          </div>
          <button class="btn" @click="completeMock">完成模考 · 查看成绩</button>
        </div>

        <div v-if="showReport" class="card report-card">
          <h3 class="section-title">模考报告</h3>
          <div class="report-overall">
            <span class="ro-score">{{ latestResult?.scores.overall.toFixed(1) }}</span>
            <span class="ro-label">预测总分</span>
          </div>
          <div class="report-weaknesses" v-if="latestResult">
            <span>主要弱项</span>
            <p>{{ weaknesses }}</p>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SkillScores } from '@/types'

interface MockResult {
  id: number
  date: string
  scores: SkillScores
  weaknesses: string[]
}

const isStarted = ref(false)
const currentSection = ref(0)
const showReport = ref(false)
const modules = [
  { index: '01', name: '听力', time: '30 分钟', desc: '4 个 Section · 40 道题 · 单次播放' },
  { index: '02', name: '阅读', time: '60 分钟', desc: '3 篇 Passage · 40 道题 · 无额外誊写时间' },
  { index: '03', name: '写作', time: '60 分钟', desc: 'Task 1 + Task 2 · 共 400+ 词' },
  { index: '04', name: '口语', time: '11-14 分钟', desc: 'Part 1 / 2 / 3 · 真实答题节奏' },
]
const sections = modules.map(({ name, time }) => ({ name, time }))
const results = ref<MockResult[]>([
  { id: 1, date: '2026-05-07', scores: { L: 6.0, R: 5.5, W: 5.0, S: 5.5, overall: 5.5 }, weaknesses: ['写作 Task 2 论证展开', '阅读 Not Given 判断'] },
  { id: 2, date: '2026-04-30', scores: { L: 5.5, R: 5.0, W: 5.0, S: 5.0, overall: 5.0 }, weaknesses: ['听力 Section 4 数字', '口语 Part 2 时长不足'] },
])
const latestResult = computed(() => results.value[0] || null)
const weaknesses = computed(() => latestResult.value ? latestResult.value.weaknesses.join(' · ') : '')
function startMock() { isStarted.value = true; currentSection.value = 0; showReport.value = false }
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
  newResult.scores.overall = Math.round((newResult.scores.L + newResult.scores.R + newResult.scores.W + newResult.scores.S) / 4 * 2) / 2
  results.value.unshift(newResult)
  showReport.value = true
}
function nextBandScore(score: number, delta: number): number { return Math.min(9, Math.round((score + delta) * 2) / 2) }
</script>

<style scoped>
.mock-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.55fr);
  gap: 1rem;
  padding: 1.5rem;
}

.mock-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.85rem;
}

.mock-copy h2 {
  max-width: 820px;
  font-size: clamp(1.6rem, 2.1vw, 2.1rem);
  line-height: 1.18;
}

.mock-copy p {
  color: var(--text-secondary);
}

.rules-panel {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.65rem;
  align-self: center;
}

.rules-panel div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255,255,255,0.03);
}

.rules-panel span { color: var(--text-muted); font-size: 0.8125rem; }
.rules-panel strong { font-size: 0.875rem; }
.mock-info-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.mock-info-card { min-height: 132px; }
.mic-header { display: flex; flex-direction: column; gap: 0.65rem; }
.module-index { color: var(--text-muted); font-family: var(--font-mono); font-size: 0.8125rem; }
.mic-title { display: block; color: var(--text-primary); font-size: 1rem; font-weight: 700; }
.mic-header p { color: var(--text-secondary); font-size: 0.8125rem; }
.mic-time { color: var(--primary-hover); font-size: 0.8125rem; font-weight: 650; }
.mock-content-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr); gap: 1rem; align-items: start; }
.results-table { margin-top: 1rem; font-size: 0.875rem; }
.rt-header, .rt-row { display: grid; grid-template-columns: 1.6fr repeat(5, 1fr); gap: 0.5rem; padding: 0.65rem 0; border-bottom: 1px solid var(--border-subtle); }
.rt-header { color: var(--text-muted); font-size: 0.75rem; font-weight: 700; }
.rt-overall { color: var(--primary-hover); font-family: var(--font-mono); font-weight: 700; }
.start-card, .mock-running, .report-card { display: flex; flex-direction: column; gap: 0.85rem; }
.start-card p { color: var(--text-secondary); font-size: 0.875rem; }
.mock-sections { display: flex; flex-direction: column; gap: 0.5rem; }
.mock-section-item { display: grid; grid-template-columns: 48px 1fr auto; gap: 0.75rem; align-items: center; padding: 0.65rem; border: 1px solid var(--border-subtle); border-radius: var(--radius); color: var(--text-muted); }
.mock-section-item.active { border-color: rgba(124, 140, 255, 0.35); color: var(--text-primary); background: rgba(124, 140, 255, 0.08); }
.mock-section-item.done { color: var(--success); }
.ms-status, .ms-time { font-size: 0.75rem; }
.ms-name { font-weight: 650; }
.report-overall { display: flex; align-items: baseline; gap: 0.5rem; }
.ro-score { color: var(--text-primary); font-family: var(--font-display); font-size: 3rem; line-height: 1; }
.ro-label { color: var(--text-muted); font-size: 0.8125rem; }
.report-weaknesses { padding: 0.75rem; border: 1px solid rgba(216, 154, 69, 0.24); border-radius: var(--radius); background: rgba(216, 154, 69, 0.08); }
.report-weaknesses span { color: var(--warning); font-size: 0.8125rem; font-weight: 700; }
.report-weaknesses p { margin-top: 0.25rem; color: var(--text-secondary); font-size: 0.875rem; }
@media (max-width: 1180px) { .mock-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mock-content-grid, .mock-hero { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .mock-info-grid { grid-template-columns: 1fr; } .rt-header, .rt-row { grid-template-columns: 1.5fr repeat(5, 0.7fr); font-size: 0.75rem; } }
</style>
