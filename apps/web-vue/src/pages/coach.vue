<template>
  <div class="coach-page">
    <section class="coach-hero card">
      <div>
        <span class="hero-label">陪练面板</span>
        <h1>今天最值得关注的是写作二稿。</h1>
        <p>她已经完成 4/5 项任务，接下来最有价值的是把刚写完的一稿立刻重写一遍。</p>
      </div>
      <div class="hero-stat"><span>连续学习</span><strong>7 天</strong></div>
    </section>

    <div class="coach-grid">
      <div class="card overview-card">
        <h2 class="font-semibold mb">她今天的学习情况</h2>
        <div class="overview-stats">
          <div class="ov-stat"><span class="ov-value">4/5</span><span class="ov-label">完成任务</span></div>
          <div class="ov-stat"><span class="ov-value">+120</span><span class="ov-label">今日 XP</span></div>
          <div class="ov-stat"><span class="ov-value">7</span><span class="ov-label">连续天数</span></div>
          <div class="ov-stat"><span class="ov-value">写作</span><span class="ov-label">最弱项</span></div>
        </div>
        <div class="coach-encourage">
          <p>今天可以鼓励她：</p>
          <blockquote>"你的 Task 2 结构比上周清晰多了！继续加油！"</blockquote>
        </div>
      </div>

      <div class="card">
        <h3 class="font-semibold mb">今日任务看板</h3>
        <div class="task-board">
          <div v-for="task in todayTasks" :key="task.id" class="tb-item" :class="{ done: task.done }">
            <span class="tb-skill-dot" :class="'dot-' + task.skill"></span>
            <span class="tb-name">{{ task.name }}</span>
            <span class="tb-time">{{ task.time }}</span>
            <span class="tb-status">{{ task.done ? '✅' : '⏳' }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="font-semibold mb">本周趋势</h3>
        <div class="trend-bars">
          <div v-for="day in weekTrend" :key="day.label" class="trend-day">
            <div class="trend-bar-wrap"><div class="trend-bar" :style="{ height: day.percent + '%' }"></div></div>
            <span class="trend-label">{{ day.label }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="font-semibold mb">留言鼓励</h3>
        <textarea v-model="coachMsg" class="coach-input" placeholder="给她留一条鼓励或建议…" rows="3"></textarea>
        <button class="btn note-btn" @click="sendNote">发送鼓励</button>
        <div v-if="sentNotes.length" class="notes-list">
          <div v-for="note in sentNotes" :key="note.id" class="note-item">
            <p class="text-sm">"{{ note.text }}"</p>
            <span class="text-xs text-muted">刚刚发送</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="font-semibold mb">本周可解锁徽章</h3>
        <div v-for="b in badges" :key="b.name" class="badge-item">
          <span class="badge-name">{{ b.name }}</span>
          <span class="badge-progress">{{ b.progress }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const coachMsg = ref('')
const sentNotes = ref<{ id: number; text: string }[]>([])
const todayTasks = [
  { id: 1, skill: 'L', name: '听力 Section 3 计时练习', time: '35min', done: true },
  { id: 2, skill: 'W', name: '写作 Task 2 一稿', time: '40min', done: true },
  { id: 3, skill: 'W', name: '写作二稿重写', time: '20min', done: false },
  { id: 4, skill: 'S', name: '口语 Part 2 重录', time: '12min', done: false },
]
const weekTrend = [
  { label: '一', percent: 85 }, { label: '二', percent: 70 }, { label: '三', percent: 90 },
  { label: '四', percent: 60 }, { label: '五', percent: 95 }, { label: '六', percent: 75 }, { label: '日', percent: 0 },
]
const badges = [
  { name: '7天连续学习', progress: '6/7天' },
  { name: '完成5篇二稿', progress: '4/5篇' },
  { name: '口语重录达人', progress: '3/5次' },
]
function sendNote() { if (!coachMsg.value.trim()) return; sentNotes.value.unshift({ id: Date.now(), text: coachMsg.value }); coachMsg.value = '' }
</script>

<style scoped>
.coach-page { display: flex; flex-direction: column; gap: 1rem; }
.coach-hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.18), transparent 28%), var(--color-surface); }
.hero-label { display: inline-block; margin-bottom: 0.25rem; color: var(--color-primary-light); font-size: 0.75rem; font-weight: 600; }
.coach-hero h1 { font-size: 1.375rem; }
.coach-hero p { color: var(--color-text-secondary); }
.hero-stat { min-width: 120px; padding: 0.75rem 1rem; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-surface-2); text-align: right; }
.hero-stat span { display: block; color: var(--color-text-muted); font-size: 0.75rem; }
.hero-stat strong { font-size: 1.25rem; }
.coach-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(280px, 0.8fr); gap: 1rem; align-items: start; }
.overview-card { grid-row: span 2; }
.mb { margin-bottom: 0.75rem; }
.overview-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 0.75rem; }
.ov-stat { padding: 0.625rem; background: var(--color-surface-2); border-radius: var(--radius-sm); text-align: center; }
.ov-value { display: block; font-family: var(--font-mono); font-size: 1.125rem; font-weight: 700; color: var(--color-primary-light); }
.ov-label { font-size: 0.6875rem; color: var(--color-text-muted); }
.coach-encourage { padding: 0.75rem; background: rgba(99,102,241,0.05); border-radius: var(--radius-sm); }
.coach-encourage blockquote { font-size: 0.875rem; color: var(--color-primary-light); font-style: italic; margin-top: 0.25rem; }
.task-board { display: flex; flex-direction: column; gap: 0.375rem; }
.tb-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem; border-radius: var(--radius-sm); font-size: 0.8125rem; }
.tb-item.done { opacity: 0.5; }
.tb-skill-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.dot-L { background: var(--color-listening); }
.dot-W { background: var(--color-writing); }
.dot-S { background: var(--color-speaking); }
.tb-name { flex: 1; }
.tb-time { font-size: 0.6875rem; color: var(--color-text-muted); }
.trend-bars { display: flex; justify-content: space-between; align-items: flex-end; height: 100px; }
.trend-day { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; }
.trend-bar-wrap { width: 24px; flex: 1; display: flex; align-items: flex-end; }
.trend-bar { width: 100%; background: var(--color-primary); border-radius: 3px 3px 0 0; min-height: 4px; transition: height 0.5s ease; }
.trend-label { font-size: 0.625rem; color: var(--color-text-muted); }
.coach-input { width: 100%; padding: 0.5rem; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); font-size: 0.8125rem; font-family: var(--font-body); resize: vertical; }
.coach-input:focus { outline: none; border-color: var(--color-primary); }
.note-btn { margin-top: 0.5rem; }
.notes-list { margin-top: 0.75rem; }
.note-item { padding: 0.5rem 0.75rem; background: var(--color-surface-2); border-radius: var(--radius-sm); border-left: 3px solid var(--color-primary); margin-bottom: 0.375rem; }
.badge-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--color-border); font-size: 0.8125rem; }
.badge-item:last-child { border-bottom: none; }
.badge-name { flex: 1; }
.badge-progress { font-family: var(--font-mono); font-size: 0.6875rem; color: var(--color-text-muted); }
@media (max-width: 1100px) { .coach-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .overview-card { grid-row: auto; } }
@media (max-width: 768px) { .coach-hero { align-items: flex-start; flex-direction: column; } .coach-grid { grid-template-columns: 1fr; } }
</style>
