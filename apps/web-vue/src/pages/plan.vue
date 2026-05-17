<template>
  <div class="plan-page">
    <section class="plan-hero">
      <div class="plan-header">
        <h2 class="text-2xl font-semibold">10 周学习路线图</h2>
        <div class="plan-meta">
          <span class="plan-progress">第 {{ store.currentWeek }} 周 / 10 周</span>
          <span class="plan-exam">距考试 {{ store.daysUntilExam }} 天 · 目标 {{ store.targetScore.toFixed(1) }}</span>
        </div>
        <div class="progress-bar plan-bar">
          <div class="plan-bar-fill" :style="{ width: (store.currentWeek / 10 * 100) + '%' }"></div>
        </div>
      </div>
      <div class="plan-focus card">
        <span class="focus-label">当前阶段</span>
        <strong>第 {{ store.currentWeek }} 周：{{ weeks[store.currentWeek - 1]?.goal }}</strong>
        <p>{{ weeks[store.currentWeek - 1]?.milestone }}</p>
      </div>
    </section>

    <div class="week-timeline">
      <div v-for="week in weeks" :key="week.num" class="week-card card" :class="{ 'week-current': week.num === store.currentWeek, 'week-done': week.num < store.currentWeek, 'week-future': week.num > store.currentWeek }">
        <div class="week-indicator">
          <span v-if="week.num < store.currentWeek" class="week-check">✅</span>
          <span v-else-if="week.num === store.currentWeek" class="week-now">●</span>
          <span v-else class="week-pending">○</span>
        </div>
        <div class="week-content">
          <div class="week-header">
            <h3 class="week-title">第 {{ week.num }} 周：{{ week.goal }}</h3>
            <span class="week-status" :class="week.num < store.currentWeek ? 'text-green' : week.num === store.currentWeek ? 'text-primary' : 'text-muted'">
              {{ week.num < store.currentWeek ? '已完成' : week.num === store.currentWeek ? '进行中' : '未开始' }}
            </span>
          </div>
          <p class="week-desc">{{ week.description }}</p>
          <div class="week-tasks">
            <span v-for="task in week.tasks" :key="task" class="week-task-tag">{{ task }}</span>
          </div>
          <div v-if="week.milestone" class="week-milestone">里程碑：{{ week.milestone }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDashboardStore } from '@/stores/dashboard'
const store = useDashboardStore()
interface WeekPlan { num: number; goal: string; description: string; tasks: string[]; milestone: string }
const weeks: WeekPlan[] = [
  { num: 1, goal: '建基线，拆弱项', description: '完成官方样题拆分练习，录制首次口语，写双 Task 诊断文，建立词块库与误差日志。', tasks: ['官方样题 ×1', '口语录音 ×1', '双Task写作', '误差日志启动'], milestone: '产出首份四科画像：题型错因、发音问题、写作子项短板' },
  { num: 2, goal: '稳定最基础流程', description: '听力笔记模板化，阅读 skim/scan 流程化，Task 2 四段式框架化，Part 2 达到 2 分钟输出。', tasks: ['听力笔记模板', '阅读 skim/scan', 'Task 2 四段式', 'Part 2 限时输出'], milestone: '能完整跑通考试流程，不再“不会做/做不完”' },
  { num: 3, goal: '听读提速', description: '听力 Section 1-4 分层复盘，阅读按题型专项训练，整理高频同义替换。', tasks: ['听力分层复盘 ×3', '阅读题型专项 ×2', '同义替换整理', '计时压力测试'], milestone: 'L/R 计时压力明显下降' },
  { num: 4, goal: '写作 Task 2 稳到 5.5-6.0', description: '每天 1 篇 Task 2：一稿→反馈→二稿循环，配合口语快答练习。', tasks: ['Task 2 一稿/天', 'AI 评分反馈', '二稿重写', '口语 Part 1 快答'], milestone: 'Task 2 在官方四维上不出现明显塌项' },
  { num: 5, goal: '口语 5.0→5.5/6.0 突破', description: 'Part 1 快答、Part 2 限时、Part 3 扩展训练，减少 filler 与长停顿。', tasks: ['Part 1 快答', 'Part 2 2分钟', 'Part 3 扩展', 'filler词分析', '重录对比'], milestone: '半程模考；开始看总分而不是单项' },
  { num: 6, goal: '写作 Task 1 + 读写联动', description: '图表/流程/地图轮训，阅读错题转写作词块，句法拓展训练。', tasks: ['Task 1 图表轮训', '阅读→写作词块', '句法拓展', '闪卡复训'], milestone: 'Task 1 不拖总写作分' },
  { num: 7, goal: '全科整合', description: '隔天整卷模考，隔天弱项 bootcamp，晚间闪卡与复盘。', tasks: ['隔天整卷', '弱项 bootcamp', '闪卡 + 复盘', '周报检查'], milestone: '整卷节奏稳定，恢复速度变快' },
  { num: 8, goal: '逼近 6.0-6.5', description: '每周 2 次全真模考，严格计时，强化二稿重写和口语重录。', tasks: ['全真模考 ×2/周', '严格计时', '二稿重写强化', '口语重录强化'], milestone: '模考均分开始接近目标区间' },
  { num: 9, goal: '最终弱项爆破', description: '把最差两科训练量提到 60%，保持其余科不掉速。', tasks: ['弱项 60% 倾斜', '其余科保持', '模考节奏定型', '错题回看'], milestone: '最低单项抬升到不致命区间' },
  { num: 10, goal: '考前定型与减噪', description: '轻量高质量训练，只做高命中复训，优化睡眠与节奏。', tasks: ['轻量训练', '高命中复训', '睡眠优化', '考前策略包'], milestone: '最终模考 + 考前策略包准备就绪' },
]
</script>

<style scoped>
.plan-page { display: flex; flex-direction: column; gap: 1.25rem; }
.plan-hero { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(300px, 0.65fr); gap: 1rem; align-items: stretch; }
.plan-header { padding: 1.25rem; border: 1px solid rgba(129, 140, 248, 0.2); border-radius: var(--radius-lg); background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.18), transparent 28%), var(--color-surface); }
.plan-meta { display: flex; justify-content: space-between; margin: 0.5rem 0; gap: 1rem; }
.plan-progress { font-family: var(--font-mono); font-size: 0.875rem; color: var(--color-primary-light); font-weight: 600; }
.plan-exam { font-size: 0.8125rem; color: var(--color-text-muted); }
.plan-bar { height: 8px; background: var(--color-border); border-radius: 4px; overflow: hidden; margin-top: 0.5rem; }
.plan-bar-fill { height: 100%; background: var(--color-primary); border-radius: 4px; transition: width 0.5s ease; }
.plan-focus { display: flex; flex-direction: column; justify-content: center; gap: 0.5rem; }
.focus-label { color: var(--color-primary-light); font-size: 0.75rem; font-weight: 600; }
.plan-focus strong { font-size: 1.125rem; }
.plan-focus p { color: var(--color-text-secondary); font-size: 0.875rem; }
.week-timeline { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.875rem; }
.week-card { display: flex; gap: 1rem; opacity: 0.5; transition: opacity 0.2s, transform 0.2s; }
.week-card:hover { transform: translateY(-1px); }
.week-card.week-current { opacity: 1; border-color: var(--color-primary); }
.week-card.week-done { opacity: 0.7; border-left: 3px solid var(--color-green); }
.week-card.week-future { opacity: 0.42; }
.week-indicator { font-size: 1.25rem; flex-shrink: 0; padding-top: 0.25rem; }
.week-now { color: var(--color-primary); }
.week-content { flex: 1; }
.week-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 0.25rem; }
.week-title { font-size: 1rem; font-weight: 600; }
.text-green { color: var(--color-green); }
.text-primary { color: var(--color-primary-light); }
.text-muted { color: var(--color-text-muted); }
.week-desc { font-size: 0.8125rem; color: var(--color-text-secondary); margin-bottom: 0.5rem; line-height: 1.5; }
.week-tasks { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-bottom: 0.5rem; }
.week-task-tag { font-size: 0.6875rem; padding: 2px 8px; border-radius: 4px; background: var(--color-surface-2); border: 1px solid var(--color-border); color: var(--color-text-secondary); }
.week-milestone { font-size: 0.75rem; color: var(--color-amber); font-style: italic; padding: 0.375rem 0.5rem; background: rgba(245,158,11,0.05); border-radius: var(--radius-sm); }
@media (max-width: 1024px) { .plan-hero, .week-timeline { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .week-card { flex-direction: column; gap: 0.25rem; } .week-header, .plan-meta { flex-direction: column; align-items: flex-start; } }
</style>
