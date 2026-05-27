<template>
  <div class="review-page page-shell">
    <header class="page-header">
      <div>
        <p class="page-kicker">复盘中心</p>
        <h1 class="page-title">复盘中心</h1>
        <p class="page-subtitle">把错误当成待处理事项：分类、复训、标记掌握，持续减少重复失误。</p>
      </div>
    </header>

    <div class="review-layout">
      <main class="review-main">
        <div class="review-toolbar card">
          <div class="segmented-tabs">
            <button v-for="f in filters" :key="f" class="segmented-tab" :class="{ active: activeFilter === f }" @click="activeFilter = f">
              {{ f }}
            </button>
          </div>
        </div>

        <div v-if="filteredErrors.length === 0" class="card empty-state">
          <h2>暂无待复盘项目</h2>
          <p>完成写作评分、听读练习或口语录音后，系统会在这里沉淀可复训的问题。</p>
        </div>

        <article v-for="err in filteredErrors" :key="err.id" class="card review-item">
          <div class="review-item-main">
            <div class="item-heading">
              <span class="status-pill" :class="skillPillClass(err.skill)">{{ skillLabel(err.skill) }}</span>
              <h2>{{ err.tag }}</h2>
            </div>
            <p>{{ err.description }}</p>
            <div class="item-meta">
              <span>{{ err.createdAt }}</span>
              <span>{{ err.resolved ? '已掌握' : '待复训' }}</span>
            </div>
          </div>
          <div class="review-actions">
            <button class="btn btn-secondary" @click="retrain(err)">Review now</button>
            <button class="btn btn-secondary" @click="resolve(err.id)">标记掌握</button>
          </div>
        </article>
      </main>

      <aside class="right-rail">
        <div class="card">
          <h3 class="section-title">Top 弱项标签</h3>
          <div class="top-tags">
            <div v-for="(tag, i) in topTags" :key="i" class="top-tag-item">
              <span class="tt-rank">{{ i + 1 }}</span>
              <span class="tt-name">{{ tag.tag }}</span>
              <span class="tt-count">{{ tag.count }}</span>
            </div>
          </div>
        </div>
        <div class="card">
          <h3 class="section-title">今日推荐复训</h3>
          <div v-if="recommendedRetrains.length" class="retrain-list">
            <button
              v-for="item in recommendedRetrains"
              :key="item.id"
              class="retrain-item"
              @click="router.push(item.route)"
            >
              <span class="status-pill" :class="{ warning: item.priority === 'High' }">{{ item.priority }}</span>
              <span>{{ item.label }}</span>
            </button>
          </div>
          <p v-else class="rail-empty">当前没有待复训项目。</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { ErrorLog, SkillKey } from '@/types'
import { SKILL_LABELS } from '@/types'
import { useDashboardStore } from '@/stores/dashboard'
import { useAuthStore } from '@/stores/supabase-auth'
import { saveErrorLog as saveErrorLogToCloud } from '@/services/dataService'
import { getTopErrorTags, getVisibleErrors } from '@/services/errorLogAnalytics'
import { debugWarn } from '@/services/debugLog'

const activeFilter = ref('全部')
const dashboard = useDashboardStore()
const auth = useAuthStore()
const router = useRouter()
const filters = ['全部', '听力', '阅读', '写作', '口语']
const filteredErrors = computed(() => getVisibleErrors(dashboard.recentErrors, activeFilter.value))
const topTags = computed(() => getTopErrorTags(dashboard.recentErrors))
const retrainRoutes: Record<SkillKey, string> = { L: '/listening', R: '/reading', W: '/writing', S: '/speaking' }
const recommendedRetrains = computed(() => (
  getVisibleErrors(dashboard.recentErrors, '全部')
    .filter(error => !error.resolved)
    .slice(0, 3)
    .map((error, index) => ({
      id: error.id,
      label: `${skillLabel(error.skill)}：${error.tag}`,
      route: retrainRoutes[error.skill],
      priority: index < 2 ? 'High' : 'Mid',
    }))
))
function skillLabel(s: SkillKey): string { return SKILL_LABELS[s] }
function skillPillClass(s: SkillKey): string {
  return ({ L: 'skill-L', R: 'skill-R', W: 'skill-W', S: 'skill-S' } as Record<SkillKey, string>)[s]
}
function retrain(err: ErrorLog) {
  router.push(retrainRoutes[err.skill])
}
async function resolve(id: string) {
  const error = dashboard.resolveRecentError(id)
  if (!error || !auth.user) return
  try {
    await saveErrorLogToCloud(error, auth.user.id)
  } catch (saveError) {
    debugWarn('[review-error-log] cloud-save:error', { saveError })
  }
}
</script>

<style scoped>
.review-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr);
  gap: 1rem;
  align-items: start;
}

.review-main {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.review-toolbar {
  padding: 1rem;
}

.empty-state {
  padding: 2rem;
}

.empty-state h2 {
  margin-bottom: 0.4rem;
  font-size: 1.1rem;
}

.empty-state p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.review-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 1rem;
  align-items: center;
}

.item-heading {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 0.35rem;
}

.item-heading h2 {
  font-size: 1rem;
}

.review-item-main p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.65rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.review-actions {
  display: flex;
  gap: 0.5rem;
}

.skill-L { color: var(--listening); }
.skill-R { color: var(--reading); }
.skill-W { color: var(--writing); }
.skill-S { color: var(--speaking); }

.top-tags {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
}

.top-tag-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  gap: 0.5rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.top-tag-item:last-child {
  border-bottom: none;
}

.tt-rank {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border-radius: 999px;
  background: var(--surface-elevated);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.tt-name {
  font-size: 0.875rem;
}

.tt-count {
  color: var(--warning);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
}

.retrain-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
}

.retrain-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  padding: 0.65rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  text-align: left;
  transition: background 140ms ease, border-color 140ms ease;
}

.retrain-item:hover {
  border-color: rgba(124, 140, 255, 0.24);
  background: rgba(124, 140, 255, 0.08);
  color: var(--text-primary);
}

.rail-empty {
  margin-top: 1rem;
  color: var(--text-muted);
  font-size: 0.875rem;
}

@media (max-width: 1024px) {
  .review-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .review-item {
    grid-template-columns: 1fr;
  }

  .review-actions {
    flex-direction: column;
  }
}
</style>
