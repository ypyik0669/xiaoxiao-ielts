<template>
  <div class="review-page">
    <h2 class="text-2xl font-semibold mb">复盘中心</h2>

    <!-- Tabs -->
    <div class="review-tabs">
      <button v-for="tab in tabs" :key="tab.key" class="review-tab" :class="{ active: activeTab === tab.key }" @click="activeTab = tab.key">
        {{ tab.label }}
      </button>
    </div>

    <!-- Tab 1: Error Log -->
    <div v-if="activeTab === 'errors'" class="tab-content">
      <div class="filter-bar">
        <button v-for="f in filters" :key="f" class="filter-btn" :class="{ active: activeFilter === f }" @click="activeFilter = f">
          {{ f }}
        </button>
      </div>
      <div v-if="filteredErrors.length === 0" class="card text-center">
        <p class="text-sm text-muted">暂无错误记录</p>
      </div>
      <div v-for="err in filteredErrors" :key="err.id" class="card error-card">
        <div class="error-header">
          <span class="error-skill-badge" :class="skillBadgeClass(err.skill)">{{ skillLabel(err.skill) }}</span>
          <span class="error-tag">{{ err.tag }}</span>
          <span class="error-date">{{ err.createdAt }}</span>
        </div>
        <p class="error-desc">{{ err.description }}</p>
        <div class="error-actions">
          <button class="btn btn-sm" @click="retrain(err)">复训</button>
          <button class="btn btn-sm btn-resolved" @click="resolve(err.id)">已掌握</button>
        </div>
      </div>
    </div>

    <!-- Tab 2: Heatmap -->
    <div v-if="activeTab === 'heatmap'" class="tab-content">
      <div class="card">
        <h3 class="font-semibold mb">最近 4 周弱项热力图</h3>
        <div class="heatmap-grid">
          <div v-for="day in heatmapDays" :key="day.date" class="heatmap-cell" :class="heatClass(day.count)" :title="day.date + ': ' + day.count + ' 个错误'"></div>
        </div>
        <div class="heatmap-legend">
          <span class="text-xs text-muted">少</span>
          <div class="legend-block l0"></div><div class="legend-block l1"></div><div class="legend-block l2"></div><div class="legend-block l3"></div>
          <span class="text-xs text-muted">多</span>
        </div>
      </div>
      <div class="card">
        <h3 class="font-semibold mb">Top 弱项标签</h3>
        <div class="top-tags">
          <div v-for="(tag, i) in topTags" :key="i" class="top-tag-item">
            <span class="tt-rank">#{{ i + 1 }}</span>
            <span class="tt-name">{{ tag.tag }}</span>
            <span class="tt-count">x{{ tag.count }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: Retrain Tasks -->
    <div v-if="activeTab === 'retrain'" class="tab-content">
      <div class="card">
        <h3 class="font-semibold mb">今日推荐复训</h3>
        <div class="retrain-list">
          <div class="retrain-item priority-high">
            <span class="ri-priority">高优先</span>
            <span>写作：论证展开专项 — 重写主体段二</span>
            <button class="btn btn-sm" @click="$router.push('/writing')">去练习</button>
          </div>
          <div class="retrain-item priority-high">
            <span class="ri-priority">高优先</span>
            <span>口语：减少 filler 词专项重录</span>
            <button class="btn btn-sm" @click="$router.push('/speaking')">去练习</button>
          </div>
          <div class="retrain-item priority-mid">
            <span class="ri-priority">中优先</span>
            <span>阅读：Not Given 题型x5道</span>
            <button class="btn btn-sm" @click="$router.push('/reading')">去练习</button>
          </div>
          <div class="retrain-item priority-mid">
            <span class="ri-priority">中优先</span>
            <span>词汇：使用率低于20%的词块复现</span>
            <button class="btn btn-sm" @click="$router.push('/flashcards')">去练习</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ErrorLog, SkillKey } from '@/types'
import { SKILL_LABELS, SKILL_COLORS } from '@/types'

const activeTab = ref<'errors' | 'heatmap' | 'retrain'>('errors')
const activeFilter = ref('全部')
const resolvedIds = ref<Set<string>>(new Set())

const tabs = [
  { key: 'errors' as const, label: '误差日志' },
  { key: 'heatmap' as const, label: '弱项热力图' },
  { key: 'retrain' as const, label: '复训任务' },
]

const filters = ['全部', '听力', '阅读', '写作', '口语']

const mockErrors: ErrorLog[] = [
  { id: 'e1', skill: 'W', tag: '论证展开不足', description: '主体段缺少"解释-例子-结果"三层展开', createdAt: '2026-05-13', resolved: false },
  { id: 'e2', skill: 'R', tag: 'Not Given 判断失误', description: '无法准确区分 False 和 Not Given', createdAt: '2026-05-12', resolved: false },
  { id: 'e3', skill: 'S', tag: 'filler 词过多', description: 'filler 词占比超过 8%', createdAt: '2026-05-11', resolved: false },
  { id: 'e4', skill: 'L', tag: '数字定位失误', description: 'Section 4 数字信息漏听', createdAt: '2026-05-10', resolved: false },
  { id: 'e5', skill: 'W', tag: '衔接词重复', description: 'but/however 重复使用超过 5 次', createdAt: '2026-05-09', resolved: false },
  { id: 'e6', skill: 'R', tag: 'Heading 匹配错误', description: '无法区分段落主旨和细节', createdAt: '2026-05-08', resolved: false },
  { id: 'e7', skill: 'S', tag: '停顿过长', description: 'Part 2 出现 3 次超过 3 秒停顿', createdAt: '2026-05-07', resolved: false },
  { id: 'e8', skill: 'W', tag: '论证展开不足', description: '论点缺乏具体例子支撑', createdAt: '2026-05-06', resolved: false },
]

const filteredErrors = computed(() => {
  let list = mockErrors.filter(e => !resolvedIds.value.has(e.id))
  if (activeFilter.value === '全部') return list
  const map: Record<string, SkillKey> = { '听力': 'L', '阅读': 'R', '写作': 'W', '口语': 'S' }
  return list.filter(e => e.skill === map[activeFilter.value])
})

const topTags = computed(() => {
  const counts: Record<string, number> = {}
  mockErrors.forEach(e => { counts[e.tag] = (counts[e.tag] || 0) + 1 })
  return Object.entries(counts).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count).slice(0, 5)
})

// Generate 28 days of heatmap data
const heatmapDays = computed(() => {
  const days = []
  for (let i = 27; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const count = mockErrors.filter(e => e.createdAt === dateStr).length + Math.floor(Math.random() * 3)
    days.push({ date: dateStr, count: Math.min(5, count) })
  }
  return days
})

function skillLabel(s: SkillKey): string { return SKILL_LABELS[s] }
function skillBadgeClass(s: SkillKey): string {
  const map: Record<SkillKey, string> = { L: 'badge-L', R: 'badge-R', W: 'badge-W', S: 'badge-S' }
  return map[s] ?? ''
}

function heatClass(count: number): string {
  if (count === 0) return 'h0'
  if (count <= 1) return 'h1'
  if (count <= 2) return 'h2'
  return 'h3'
}

function retrain(err: ErrorLog) {
  const routes: Record<SkillKey, string> = { L: '/listening', R: '/reading', W: '/writing', S: '/speaking' }
  window.open(routes[err.skill], '_self')
}

function resolve(id: string) { resolvedIds.value.add(id) }
</script>

<style scoped>
.mb { margin-bottom: 1rem; }

.review-tabs { display: flex; gap: 0; border-bottom: 1px solid var(--color-border); margin-bottom: 1rem; }
.review-tab { padding: 0.625rem 1.25rem; background: transparent; border: none; border-bottom: 2px solid transparent; color: var(--color-text-muted); font-size: 0.875rem; cursor: pointer; font-family: var(--font-body); }
.review-tab.active { color: var(--color-text); border-bottom-color: var(--color-primary); }

.filter-bar { display: flex; gap: 0.375rem; margin-bottom: 1rem; }
.filter-btn { padding: 0.25rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: transparent; color: var(--color-text-muted); font-size: 0.75rem; cursor: pointer; }
.filter-btn.active { border-color: var(--color-primary); color: var(--color-primary-light); background: rgba(99,102,241,0.1); }

.error-card { margin-bottom: 0.5rem; }
.error-header { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.375rem; }
.error-skill-badge { font-size: 0.625rem; font-weight: 600; padding: 2px 6px; border-radius: 3px; color: white; }
.badge-L { background: var(--color-listening); }
.badge-R { background: var(--color-reading); }
.badge-W { background: var(--color-writing); }
.badge-S { background: var(--color-speaking); }
.error-tag { font-weight: 600; font-size: 0.8125rem; }
.error-date { margin-left: auto; font-size: 0.6875rem; color: var(--color-text-muted); }
.error-desc { font-size: 0.75rem; color: var(--color-text-secondary); margin-bottom: 0.5rem; }
.error-actions { display: flex; gap: 0.5rem; }
.btn-sm { padding: 0.25rem 0.75rem; font-size: 0.75rem; }
.btn-resolved { background: var(--color-surface-2); color: var(--color-text); border: 1px solid var(--color-border); }

/* Heatmap */
.heatmap-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; margin-bottom: 0.75rem; }
.heatmap-cell { aspect-ratio: 1; border-radius: 3px; }
.heatmap-cell.h0 { background: var(--color-surface-2); }
.heatmap-cell.h1 { background: rgba(99,102,241,0.2); }
.heatmap-cell.h2 { background: rgba(99,102,241,0.5); }
.heatmap-cell.h3 { background: rgba(99,102,241,0.8); }
.heatmap-legend { display: flex; align-items: center; gap: 4px; justify-content: flex-end; }
.legend-block { width: 12px; height: 12px; border-radius: 2px; }
.l0 { background: var(--color-surface-2); }
.l1 { background: rgba(99,102,241,0.2); }
.l2 { background: rgba(99,102,241,0.5); }
.l3 { background: rgba(99,102,241,0.8); }

.top-tag-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0; }
.tt-rank { font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-muted); width: 24px; }
.tt-name { font-size: 0.8125rem; flex: 1; }
.tt-count { font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-amber); }

/* Retrain */
.retrain-list { display: flex; flex-direction: column; gap: 0.5rem; }
.retrain-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: var(--radius-sm); font-size: 0.8125rem; }
.priority-high { background: rgba(244,63,94,0.05); border: 1px solid rgba(244,63,94,0.15); }
.priority-mid { background: rgba(245,158,11,0.05); border: 1px solid rgba(245,158,11,0.15); }
.ri-priority { font-size: 0.6875rem; font-weight: 600; white-space: nowrap; }
.priority-high .ri-priority { color: var(--color-red); }
.priority-mid .ri-priority { color: var(--color-amber); }
.retrain-item .btn { margin-left: auto; }
</style>
