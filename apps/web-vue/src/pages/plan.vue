<template>
  <div class="page-shell plan-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">学习路线</p>
        <h1 class="page-title">10 周学习路线图</h1>
        <p class="page-subtitle">
          用当前周作为主线：先稳住流程，再提高听读速度，最后集中处理最低分项。
        </p>
      </div>
      <div class="plan-stat">
        <span>距考试</span>
        <strong>{{ store.daysUntilExam }} 天</strong>
      </div>
    </header>

    <section class="plan-hero">
      <div class="hero-panel plan-summary">
        <div>
          <span class="status-pill primary">第 {{ store.currentWeek }} 周 / 10 周</span>
          <h2>当前重点：{{ currentWeek?.goal }}</h2>
          <p>{{ currentWeek?.milestone }}</p>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: (store.currentWeek / 10 * 100) + '%' }"></div>
        </div>
      </div>

      <aside class="card plan-focus">
        <span class="meta-label">目标分数</span>
        <strong>{{ store.targetScore.toFixed(1) }}</strong>
        <p>每天优先完成当前周的主任务，再用复盘中心处理高频错误。</p>
      </aside>
    </section>

    <section class="week-timeline">
      <article
        v-for="week in weeks"
        :key="week.num"
        class="card week-card"
        :class="{ 'week-current': week.num === store.currentWeek, 'week-done': week.num < store.currentWeek, 'week-future': week.num > store.currentWeek }"
      >
        <div class="week-indicator" :class="weekState(week.num)"></div>
        <div class="week-content">
          <div class="week-header">
            <h2>第 {{ week.num }} 周：{{ week.goal }}</h2>
            <span class="status-pill" :class="statusClass(week.num)">
              {{ statusLabel(week.num) }}
            </span>
          </div>
          <p class="week-desc">{{ week.description }}</p>
          <div class="week-tasks">
            <span v-for="task in week.tasks" :key="task">{{ task }}</span>
          </div>
          <div v-if="week.milestone" class="week-milestone">
            <span>里程碑</span>
            <p>{{ week.milestone }}</p>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'

const store = useDashboardStore()

interface WeekPlan {
  num: number
  goal: string
  description: string
  tasks: string[]
  milestone: string
}

const weeks = computed<WeekPlan[]>(() => {
  const currentBand = store.privateProfile.currentBand
  const targetBand = store.privateProfile.targetBand
  const nearTargetBand = Math.max(currentBand, targetBand - 0.5)
  const writingGoalRange = bandRange(currentBand, Math.min(targetBand, currentBand + 0.75))
  const speakingGoalRange = bandRange(currentBand, Math.min(targetBand, currentBand + 0.75))
  const targetApproachRange = bandRange(nearTargetBand, targetBand)

  return [
  { num: 1, goal: '建基线，拆弱项', description: '完成官方样题拆分练习，录制首次口语，写双 Task 诊断文，建立词块库与误差日志。', tasks: ['官方样题 x1', '口语录音 x1', '双 Task 写作', '误差日志启动'], milestone: '产出首份四科画像：题型错因、发音问题、写作子项短板' },
  { num: 2, goal: '稳定基础流程', description: '听力笔记模板化，阅读 skim/scan 流程化，Task 2 四段式框架化，Part 2 达到 2 分钟输出。', tasks: ['听力笔记模板', '阅读定位流程', 'Task 2 框架', 'Part 2 限时输出'], milestone: '能完整跑通考试流程，不再出现“不会做/做不完”' },
  { num: 3, goal: '听读提速', description: '听力 Section 1-4 分层复盘，阅读按题型专项训练，整理高频同义替换。', tasks: ['听力分层复盘 x3', '阅读题型专项 x2', '同义替换整理', '计时压力测试'], milestone: 'L/R 计时压力明显下降' },
  { num: 4, goal: `写作 Task 2 稳到 ${writingGoalRange}`, description: '每天 1 篇 Task 2：一稿、反馈、二稿循环，配合口语快答练习。', tasks: ['Task 2 一稿/天', 'AI 评分反馈', '二稿重写', '口语 Part 1 快答'], milestone: 'Task 2 在官方四维上不出现明显塌项' },
  { num: 5, goal: `口语 ${speakingGoalRange} 突破`, description: 'Part 1 快答、Part 2 限时、Part 3 扩展训练，减少 filler 与长停顿。', tasks: ['Part 1 快答', 'Part 2 2 分钟', 'Part 3 扩展', 'filler 分析', '重录对比'], milestone: '半程模考；开始看总分而不是单项' },
  { num: 6, goal: '写作 Task 1 + 读写联动', description: '图表、流程、地图轮训；阅读错题转写作词块；句法拓展训练。', tasks: ['Task 1 图表轮训', '阅读转写作词块', '句法拓展', '闪卡复训'], milestone: 'Task 1 不拖总写作分' },
  { num: 7, goal: '全科整合', description: '隔天整卷模考，隔天弱项 bootcamp，晚间闪卡与复盘。', tasks: ['隔天整卷', '弱项 bootcamp', '闪卡 + 复盘', '周报检查'], milestone: '整卷节奏稳定，恢复速度变快' },
  { num: 8, goal: `逼近 ${targetApproachRange}`, description: '每周 2 次全真模考，严格计时，强化二稿重写和口语重录。', tasks: ['全真模考 x2/周', '严格计时', '二稿重写强化', '口语重录强化'], milestone: '模考均分开始接近目标区间' },
  { num: 9, goal: '最终弱项突破', description: '把最差两科训练量提到 60%，保持其余科不掉速。', tasks: ['弱项 60% 倾斜', '其余科保持', '模考节奏定型', '错题回看'], milestone: '最低单项抬升到不致命区间' },
  { num: 10, goal: '考前定型与减噪', description: '轻量高质量训练，只做高命中复训，优化睡眠与节奏。', tasks: ['轻量训练', '高命中复训', '睡眠优化', '考前策略包'], milestone: '最终模考 + 考前策略包准备就绪' },
  ]
})

const currentWeek = computed(() => weeks.value[store.currentWeek - 1])

function bandRange(start: number, end: number) {
  const roundedStart = roundQuarter(start)
  const roundedEnd = roundQuarter(Math.max(start, end))
  return roundedStart === roundedEnd ? formatBand(roundedEnd) : `${formatBand(roundedStart)}-${formatBand(roundedEnd)}`
}

function roundQuarter(value: number) {
  return Math.round(value * 4) / 4
}

function formatBand(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2).replace(/0$/, '')
}

function statusLabel(weekNum: number) {
  if (weekNum < store.currentWeek) return '已完成'
  if (weekNum === store.currentWeek) return '进行中'
  return '未开始'
}

function statusClass(weekNum: number) {
  if (weekNum < store.currentWeek) return 'success'
  if (weekNum === store.currentWeek) return 'primary'
  return ''
}

function weekState(weekNum: number) {
  if (weekNum < store.currentWeek) return 'done'
  if (weekNum === store.currentWeek) return 'current'
  return 'future'
}
</script>

<style scoped>
.plan-stat {
  min-width: 132px;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: right;
}

.plan-stat span {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.plan-stat strong {
  font-size: 1.25rem;
}

.plan-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(280px, 0.55fr);
  gap: 1rem;
}

.plan-summary {
  display: flex;
  min-height: 220px;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.5rem;
}

.plan-summary > div {
  position: relative;
  z-index: 1;
}

.plan-summary h2 {
  margin-top: 1rem;
  font-size: clamp(1.5rem, 2vw, 2rem);
  line-height: 1.2;
}

.plan-summary p {
  max-width: 760px;
  margin-top: 0.7rem;
  color: var(--text-secondary);
}

.plan-focus {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.55rem;
}

.plan-focus strong {
  font-size: 2.4rem;
  line-height: 1;
}

.plan-focus p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.week-timeline {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.week-card {
  display: flex;
  gap: 1rem;
  min-height: 190px;
}

.week-card.week-current {
  border-color: rgba(124, 140, 255, 0.42);
  background:
    radial-gradient(circle at top right, rgba(124, 140, 255, 0.1), transparent 34%),
    var(--surface);
}

.week-card.week-future {
  opacity: 0.62;
}

.week-indicator {
  width: 0.7rem;
  height: 0.7rem;
  margin-top: 0.35rem;
  border-radius: 999px;
  border: 1px solid var(--border);
}

.week-indicator.done { background: var(--success); border-color: var(--success); }
.week-indicator.current { background: var(--primary); border-color: var(--primary); box-shadow: 0 0 0 4px rgba(124, 140, 255, 0.13); }
.week-indicator.future { background: transparent; }

.week-content {
  flex: 1;
}

.week-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.week-header h2 {
  font-size: 1rem;
  line-height: 1.4;
}

.week-desc {
  margin-top: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.week-tasks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.75rem;
}

.week-tasks span {
  padding: 0.25rem 0.55rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.week-milestone {
  margin-top: 0.8rem;
  padding: 0.7rem 0.75rem;
  border: 1px solid rgba(216, 154, 69, 0.18);
  border-radius: var(--radius);
  background: rgba(216, 154, 69, 0.07);
}

.week-milestone span {
  color: var(--warning);
  font-size: 0.75rem;
  font-weight: 650;
}

.week-milestone p {
  margin-top: 0.2rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

@media (max-width: 1120px) {
  .plan-hero,
  .week-timeline {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .plan-stat { text-align: left; }
  .week-card { min-height: 0; }
  .week-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
