<template>
  <div class="page-shell diagnostic-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">基线诊断</p>
        <h1 class="page-title">先测准当前水平，再安排每天怎么练。</h1>
        <p class="page-subtitle">
          诊断会覆盖听、读、写、说四项，输出当前能力画像、弱项优先级和接下来十周的训练重点。
        </p>
      </div>
      <button class="btn" @click="startDiagnostic">开始诊断</button>
    </header>

    <section class="hero-panel diagnostic-hero">
      <div class="hero-copy">
        <p class="hero-overline">约 35 分钟完成</p>
        <h2>一份可以直接指导学习安排的私人诊断。</h2>
        <p>
          不只看总分。系统会把题型错误、写作四维、口语流利度和复盘优先级拆出来，避免每天不知道先练什么。
        </p>
      </div>
      <div class="hero-summary">
        <div class="summary-row">
          <span>目标区间</span>
          <strong>6.5 - 7.0</strong>
        </div>
        <div class="summary-row">
          <span>训练周期</span>
          <strong>10 周</strong>
        </div>
        <div class="summary-row">
          <span>完成后获得</span>
          <strong>四科画像 + 路线图</strong>
        </div>
      </div>
    </section>

    <section class="diagnostic-grid">
      <article v-for="item in diagnostics" :key="item.skill" class="card diagnostic-card">
        <div class="skill-row">
          <span class="skill-dot" :class="item.className"></span>
          <div>
            <h2>{{ item.skill }}</h2>
            <span>{{ item.duration }}</span>
          </div>
        </div>
        <p>{{ item.description }}</p>
        <div class="card-meta">
          <span>{{ item.output }}</span>
        </div>
      </article>
    </section>

    <section class="card result-preview">
      <div>
        <h2 class="section-title">完成后会得到什么</h2>
        <p class="section-copy">
          一份偏实战的学习画像：每个技能目前卡在哪里、下一周应该先做什么、哪些错误必须反复复盘。
        </p>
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
.diagnostic-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr);
  gap: 1.25rem;
  padding: 1.5rem;
}

.hero-copy {
  position: relative;
  z-index: 1;
  max-width: 720px;
}

.hero-overline {
  color: var(--primary-hover);
  font-size: 0.8125rem;
  font-weight: 650;
}

.hero-copy h2 {
  margin-top: 0.45rem;
  font-size: clamp(1.5rem, 2vw, 2rem);
  line-height: 1.2;
}

.hero-copy p:last-child {
  margin-top: 0.7rem;
  color: var(--text-secondary);
}

.hero-summary {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.75rem;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(15, 18, 26, 0.68);
}

.summary-row span {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.summary-row strong {
  font-size: 0.9375rem;
}

.diagnostic-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.diagnostic-card {
  display: flex;
  min-height: 180px;
  flex-direction: column;
  gap: 1rem;
}

.skill-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.skill-row h2 {
  font-size: 1rem;
}

.skill-row span:last-child {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.skill-dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
}

.skill-dot.listening { background: var(--listening); }
.skill-dot.reading { background: var(--reading); }
.skill-dot.writing { background: var(--writing); }
.skill-dot.speaking { background: var(--speaking); }

.diagnostic-card p,
.result-preview p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.card-meta {
  margin-top: auto;
}

.card-meta span,
.preview-list span {
  display: inline-flex;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.result-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.preview-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}

@media (max-width: 1180px) {
  .diagnostic-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 900px) {
  .diagnostic-hero { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .diagnostic-grid { grid-template-columns: 1fr; }
  .result-preview {
    align-items: flex-start;
    flex-direction: column;
  }
  .preview-list { justify-content: flex-start; }
}
</style>
