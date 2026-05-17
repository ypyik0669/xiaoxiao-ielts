<template>
  <div class="diagnostic-page">
    <section class="diagnostic-hero">
      <div class="hero-copy">
        <p class="hero-label">基线诊断</p>
        <h1>先把她现在的真实水平测准，再开始冲刺。</h1>
        <p class="hero-description">
          诊断覆盖听、读、写、说四项，输出当前画像、薄弱项排序和接下来十周的训练重点。
        </p>
        <button class="btn hero-action" @click="startDiagnostic">开始诊断</button>
      </div>
      <div class="hero-summary">
        <div class="summary-row"><span>目标分数</span><strong>6.5 - 7.0</strong></div>
        <div class="summary-row"><span>诊断时长</span><strong>约 35 分钟</strong></div>
        <div class="summary-row"><span>输出内容</span><strong>四科画像 + 十周计划</strong></div>
      </div>
    </section>

    <section class="diagnostic-grid">
      <article v-for="item in diagnostics" :key="item.skill" class="card diagnostic-card">
        <div class="skill-row">
          <span class="skill-dot" :class="item.className"></span>
          <h2>{{ item.skill }}</h2>
        </div>
        <p>{{ item.description }}</p>
        <div class="card-meta">
          <span>{{ item.duration }}</span>
          <span>{{ item.output }}</span>
        </div>
      </article>
    </section>

    <section class="card result-preview">
      <div>
        <h2>完成后你会得到什么</h2>
        <p>不是一个笼统总分，而是一份可以直接指导每天训练安排的私人学习画像。</p>
      </div>
      <div class="preview-list">
        <span>听读速度差距</span>
        <span>写作四维评分</span>
        <span>口语流利度与停顿</span>
        <span>优先级训练顺序</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
const diagnostics = [
  { skill: '听力', description: '检查细节捕捉、同义替换识别和笔记节奏。', duration: '8 分钟', output: '题型错因', className: 'listening' },
  { skill: '阅读', description: '检查略读速度、定位效率和段落匹配能力。', duration: '8 分钟', output: '速度画像', className: 'reading' },
  { skill: '写作', description: '通过 Task 1/2 判断任务回应、结构和语言短板。', duration: '12 分钟', output: '四维评分', className: 'writing' },
  { skill: '口语', description: '记录流利度、词汇、语法和发音上的真实弱点。', duration: '7 分钟', output: 'AI 评分', className: 'speaking' },
]

function startDiagnostic() {
  router.push('/plan')
}
</script>

<style scoped>
.diagnostic-page { display: flex; flex-direction: column; gap: 1.25rem; }
.diagnostic-hero { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(280px, 0.7fr); gap: 1rem; padding: 1.5rem; border: 1px solid rgba(129, 140, 248, 0.22); border-radius: var(--radius-lg); background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.22), transparent 30%), linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(18, 18, 26, 0.98)); }
.hero-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem; }
.hero-label { color: var(--color-primary-light); font-size: 0.8125rem; font-weight: 600; }
.hero-copy h1 { max-width: 720px; font-size: clamp(1.35rem, 2vw, 2rem); line-height: 1.25; }
.hero-description { max-width: 640px; color: var(--color-text-secondary); }
.hero-summary { display: flex; flex-direction: column; justify-content: center; gap: 0.75rem; }
.summary-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.875rem 1rem; border-radius: var(--radius-sm); background: rgba(18, 18, 26, 0.72); border: 1px solid var(--color-border); }
.summary-row span { color: var(--color-text-muted); font-size: 0.8125rem; }
.diagnostic-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.diagnostic-card { display: flex; flex-direction: column; gap: 0.875rem; }
.skill-row { display: flex; align-items: center; gap: 0.625rem; }
.skill-row h2 { font-size: 1rem; }
.skill-dot { width: 0.625rem; height: 0.625rem; border-radius: 999px; }
.skill-dot.listening { background: var(--color-listening); }
.skill-dot.reading { background: var(--color-reading); }
.skill-dot.writing { background: var(--color-writing); }
.skill-dot.speaking { background: var(--color-speaking); }
.diagnostic-card p, .result-preview p { color: var(--color-text-secondary); font-size: 0.875rem; }
.card-meta { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: auto; }
.card-meta span, .preview-list span { padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-surface-2); color: var(--color-text-secondary); font-size: 0.75rem; }
.result-preview { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.result-preview h2 { margin-bottom: 0.25rem; font-size: 1rem; }
.preview-list { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; }
@media (max-width: 1100px) { .diagnostic-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 900px) { .diagnostic-hero { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .diagnostic-grid { grid-template-columns: 1fr; } .result-preview { align-items: flex-start; flex-direction: column; } .preview-list { justify-content: flex-start; } }
</style>
