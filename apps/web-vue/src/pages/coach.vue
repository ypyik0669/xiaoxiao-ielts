<template>
  <div class="coach-page">
    <div class="coach-grid">
      <!-- Overview -->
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

      <!-- Task Board -->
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

      <!-- Weekly Trend -->
      <div class="card">
        <h3 class="font-semibold mb">本周趋势</h3>
        <div class="trend-bars">
          <div v-for="day in weekTrend" :key="day.label" class="trend-day">
            <div class="trend-bar-wrap"><div class="trend-bar" :style="{ height: day.percent + '%' }"></div></div>
            <span class="trend-label">{{ day.label }}</span>
          </div>
        </div>
      </div>

      <!-- Coach Note -->
      <div class="card">
        <h3 class="font-semibold mb">留言鼓励</h3>
        <textarea v-model="coachMsg" class="coach-input" placeholder="给她留一条鼓励或建议…" rows="3"></textarea>
        <button class="btn" @click="sendNote" style="margin-top: 0.5rem;">发送鼓励</button>
        <div v-if="sentNotes.length" class="notes-list">
          <div v-for="note in sentNotes" :key="note.id" class="note-item">
            <p class="text-sm">"{{ note.text }}"</p>
            <span class="text-xs text-muted">刚刚发送</span>
          </div>
        </div>
      </div>

      <!-- Badges -->
      <div class="card">
        <h3 class="font-semibold mb">本周可解锁徽章</h3>
        <div v-for="b in badges" :key="b.name" class="badge-item">
          <span class="badge-icon">{{ b.icon }}</span>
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
  { icon: '', name: '7天连续学习', progress: '6/7天' },
  { icon: '', name: '完成5篇二稿', progress: '4/5篇' },
  { icon: '', name: '口语重录达人', progress: '3/5次' },
]

function sendNote() {
  if (!coachMsg.value.trim()) return
  sentNotes.value.unshift({ id: Date.now(), text: coachMsg.value })
  coachMsg.value = ''
}
</script>

<style scoped>
.coach-page { max-width: 1000px; }
.coach-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
@media (max-width: 768px) { .coach-grid { grid-template-columns: 1fr; } }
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
.dot-R { background: var(--color-reading); }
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
.notes-list { margin-top: 0.75rem; }
.note-item { padding: 0.5rem 0.75rem; background: var(--color-surface-2); border-radius: var(--radius-sm); border-left: 3px solid var(--color-primary); margin-bottom: 0.375rem; }

.badge-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--color-border); font-size: 0.8125rem; }
.badge-item:last-child { border-bottom: none; }
.badge-icon { font-size: 1.25rem; }
.badge-name { flex: 1; }
.badge-progress { font-family: var(--font-mono); font-size: 0.6875rem; color: var(--color-text-muted); }
</style>
