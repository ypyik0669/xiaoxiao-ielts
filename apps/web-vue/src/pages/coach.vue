<template>
  <div class="page-shell coach-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">陪练面板</p>
        <h1 class="page-title">她今天最值得关注的是写作二稿。</h1>
        <p class="page-subtitle">
          已完成 4/5 项任务。接下来最有价值的是把刚写完的一稿立刻重写一遍。
        </p>
      </div>
      <div class="hero-stat">
        <span>连续学习</span>
        <strong>7 天</strong>
      </div>
    </header>

    <section class="hero-panel coach-hero">
      <div>
        <h2>今天的陪练重点</h2>
        <p>给她一个明确、温和、可执行的下一步：重写 Task 2 二稿，并只改结构衔接和论证展开。</p>
      </div>
      <button class="btn">查看今日任务</button>
    </section>

    <div class="coach-grid">
      <div class="card overview-card">
        <h2 class="section-title">今日学习情况</h2>
        <div class="overview-stats">
          <div class="ov-stat"><span class="ov-value">4/5</span><span class="ov-label">完成任务</span></div>
          <div class="ov-stat"><span class="ov-value">120</span><span class="ov-label">今日积分</span></div>
          <div class="ov-stat"><span class="ov-value">7</span><span class="ov-label">连续天数</span></div>
          <div class="ov-stat"><span class="ov-value">写作</span><span class="ov-label">当前弱项</span></div>
        </div>
        <div class="coach-insight">
          <p>建议留言</p>
          <blockquote>“你的 Task 2 结构比上周清楚很多。今天只专注把 body 段的解释写完整。”</blockquote>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">今日任务看板</h2>
        <div class="task-board">
          <div v-for="task in todayTasks" :key="task.id" class="tb-item" :class="{ done: task.done }">
            <span class="tb-skill-dot" :class="'dot-' + task.skill"></span>
            <span class="tb-name">{{ task.name }}</span>
            <span class="tb-time">{{ task.time }}</span>
            <span class="status-pill" :class="task.done ? 'success' : 'warning'">{{ task.done ? '完成' : '待做' }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">本周趋势</h2>
        <div class="trend-bars">
          <div v-for="day in weekTrend" :key="day.label" class="trend-day">
            <div class="trend-bar-wrap"><div class="trend-bar" :style="{ height: day.percent + '%' }"></div></div>
            <span class="trend-label">{{ day.label }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">留言建议</h2>
        <textarea v-model="coachMsg" class="coach-input" placeholder="给她留一条具体建议..." rows="3"></textarea>
        <button class="btn note-btn" @click="sendNote">发送留言</button>
        <div v-if="sentNotes.length" class="notes-list">
          <div v-for="note in sentNotes" :key="note.id" class="note-item">
            <p>"{{ note.text }}"</p>
            <span>刚刚发送</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">本周可达成目标</h2>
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
  { label: '一', percent: 85 },
  { label: '二', percent: 70 },
  { label: '三', percent: 90 },
  { label: '四', percent: 60 },
  { label: '五', percent: 95 },
  { label: '六', percent: 75 },
  { label: '日', percent: 0 },
]

const badges = [
  { name: '7 天连续学习', progress: '6/7 天' },
  { name: '完成 5 篇二稿', progress: '4/5 篇' },
  { name: '口语重录 5 次', progress: '3/5 次' },
]

function sendNote() {
  if (!coachMsg.value.trim()) return
  sentNotes.value.unshift({ id: Date.now(), text: coachMsg.value })
  coachMsg.value = ''
}
</script>

<style scoped>
.hero-stat {
  min-width: 132px;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: right;
}

.hero-stat span {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.hero-stat strong {
  font-size: 1.25rem;
}

.coach-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.5rem;
}

.coach-hero > * {
  position: relative;
  z-index: 1;
}

.coach-hero h2 {
  font-size: clamp(1.45rem, 2vw, 2rem);
}

.coach-hero p {
  max-width: 720px;
  margin-top: 0.55rem;
  color: var(--text-secondary);
}

.coach-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(280px, 0.8fr);
  gap: 1rem;
  align-items: start;
}

.overview-card {
  grid-row: span 2;
}

.overview-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-top: 1rem;
}

.ov-stat {
  padding: 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
  text-align: center;
}

.ov-value {
  display: block;
  color: var(--primary-hover);
  font-size: 1.25rem;
  font-weight: 700;
}

.ov-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.coach-insight {
  margin-top: 1rem;
  padding: 0.9rem;
  border: 1px solid rgba(124, 140, 255, 0.18);
  border-radius: var(--radius);
  background: rgba(124, 140, 255, 0.07);
}

.coach-insight p {
  color: var(--primary-hover);
  font-size: 0.75rem;
  font-weight: 650;
}

.coach-insight blockquote {
  margin-top: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.7;
}

.task-board {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
}

.tb-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.875rem;
}

.tb-item:last-child { border-bottom: none; }
.tb-item.done { opacity: 0.68; }

.tb-skill-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 999px;
}

.dot-L { background: var(--listening); }
.dot-W { background: var(--writing); }
.dot-S { background: var(--speaking); }

.tb-name { flex: 1; }
.tb-time { color: var(--text-muted); font-size: 0.75rem; }

.trend-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 130px;
  margin-top: 1rem;
}

.trend-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.trend-bar-wrap {
  width: 26px;
  height: 96px;
  display: flex;
  align-items: flex-end;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  overflow: hidden;
}

.trend-bar {
  width: 100%;
  min-height: 4px;
  border-radius: 999px 999px 0 0;
  background: linear-gradient(180deg, var(--primary-hover), var(--primary));
  transition: height 360ms ease;
}

.trend-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.coach-input {
  width: 100%;
  margin-top: 1rem;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
  color: var(--text-primary);
  resize: vertical;
}

.coach-input:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}

.note-btn {
  margin-top: 0.75rem;
}

.notes-list {
  margin-top: 0.9rem;
}

.note-item {
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.note-item p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.note-item span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.badge-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.875rem;
}

.badge-item:last-child { border-bottom: none; }
.badge-name { flex: 1; }
.badge-progress {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

@media (max-width: 1120px) {
  .coach-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .overview-card { grid-row: auto; }
}

@media (max-width: 768px) {
  .hero-stat { text-align: left; }
  .coach-hero {
    align-items: flex-start;
    flex-direction: column;
  }
  .coach-grid {
    grid-template-columns: 1fr;
  }
}
</style>
