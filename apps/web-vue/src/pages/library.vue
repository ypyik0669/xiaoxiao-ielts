<template>
  <section class="page-shell library-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">离线内容库</p>
        <h1 class="page-title">四个月训练内容，全部内置在网页里。</h1>
        <p class="page-subtitle">
          按技能、题型和练习形式自由刷题，也可以继续跟随首页的每日计划。
        </p>
      </div>
    </header>

    <section class="hero-panel library-hero">
      <div class="library-copy">
        <h2>离线也能练的私人题库。</h2>
        <p>写作、口语、阅读、听力材料都已经整理成可直接开始的练习卡片。</p>
      </div>
      <div class="hero-stats">
        <div><strong>{{ stats.writingTask2 + stats.writingTask1 }}</strong><span>写作题</span></div>
        <div><strong>{{ stats.speaking }}</strong><span>口语组</span></div>
        <div><strong>{{ stats.reading + stats.listening }}</strong><span>听读材料</span></div>
        <div><strong>{{ stats.sources }}</strong><span>资料源</span></div>
      </div>
    </section>

    <section class="source-section">
      <div class="section-heading">
        <h2>资料库来源</h2>
        <p>已把可用思路吸收到内部练习；无明确授权的原文、PDF 和音频只做来源索引。</p>
      </div>
      <div class="source-grid">
        <article v-for="source in librarySourceCollections" :key="source.id" class="card source-card">
          <div class="card-top">
            <span class="status-pill">{{ source.type }}</span>
            <span class="item-meta">{{ source.license }}</span>
          </div>
          <h2>{{ source.title }}</h2>
          <p>{{ source.note }}</p>
          <div class="source-footer">
            <span>{{ source.usage }}</span>
            <a :href="source.url" target="_blank" rel="noreferrer">查看来源</a>
          </div>
        </article>
      </div>
    </section>

    <div class="segmented-tabs">
      <button
        v-for="skill in skills"
        :key="skill.key"
        class="segmented-tab"
        :class="{ active: activeSkill === skill.key }"
        @click="activeSkill = skill.key"
      >
        {{ skill.label }}
      </button>
    </div>

    <div class="library-grid">
      <article v-for="item in visibleItems" :key="item.id" class="card library-card">
        <div class="card-top">
          <span class="status-pill">{{ item.kind }}</span>
          <span class="item-meta">{{ item.meta }}</span>
        </div>
        <h2>{{ item.title }}</h2>
        <p>{{ item.description }}</p>
        <div class="quality-row">
          <span>{{ item.difficulty }}</span>
          <span>{{ item.quality }}</span>
        </div>
        <RouterLink class="btn btn-secondary" :to="item.route">开始练习</RouterLink>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  getLibraryStats,
  librarySourceCollections,
  listeningSections,
  readingPassages,
  speakingCueSets,
  writingPrompts,
} from '@/services/contentLibrary'

const stats = getLibraryStats()
const activeSkill = ref<'all' | 'writing' | 'speaking' | 'reading' | 'listening'>('all')

const skills = [
  { key: 'all' as const, label: '全部' },
  { key: 'writing' as const, label: '写作' },
  { key: 'speaking' as const, label: '口语' },
  { key: 'reading' as const, label: '阅读' },
  { key: 'listening' as const, label: '听力' },
]

const items = [
  ...writingPrompts.slice(0, 24).map(prompt => ({
    id: prompt.id,
    skill: 'writing' as const,
    kind: prompt.type === 'task2' ? 'Task 2' : 'Task 1',
    meta: `${prompt.timeLimitMin} 分钟`,
    title: prompt.title,
    description: prompt.prompt,
    route: '/writing',
    difficulty: prompt.type === 'task2' ? 'Band 5.5→6.5' : 'Task 1 structure',
    quality: '内部题库',
  })),
  ...speakingCueSets.slice(0, 24).map(cue => ({
    id: cue.id,
    skill: 'speaking' as const,
    kind: `Part ${cue.part}`,
    meta: `${cue.targetTimeSec} 秒`,
    title: cue.topic,
    description: cue.prompts[0],
    route: '/speaking',
    difficulty: `Part ${cue.part}`,
    quality: 'AI 可评分',
  })),
  ...readingPassages.slice(0, 18).map(passage => ({
    id: passage.id,
    skill: 'reading' as const,
    kind: 'Passage',
    meta: `${passage.wordCount} 词`,
    title: passage.title,
    description: passage.content.split('\n')[0],
    route: '/reading',
    difficulty: '定位 + 推断',
    quality: '同义替换训练',
  })),
  ...listeningSections.slice(0, 18).map(section => ({
    id: section.id,
    skill: 'listening' as const,
    kind: `Section ${section.sectionNumber}`,
    meta: `${section.questions.length} 题`,
    title: section.title,
    description: section.description,
    route: '/listening',
    difficulty: `Section ${section.sectionNumber}`,
    quality: 'TTS + transcript',
  })),
]

const visibleItems = computed(() => {
  if (activeSkill.value === 'all') return items
  return items.filter(item => item.skill === activeSkill.value)
})
</script>

<style scoped>
.library-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  padding: 1.5rem;
}

.library-copy {
  position: relative;
  z-index: 1;
}

.library-copy h2 {
  font-size: clamp(1.45rem, 2vw, 2rem);
}

.library-copy p {
  margin-top: 0.55rem;
  color: var(--text-secondary);
}

.hero-stats {
  position: relative;
  z-index: 1;
  display: grid;
  min-width: 480px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
}

.hero-stats div {
  padding: 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.hero-stats strong,
.hero-stats span {
  display: block;
}

.hero-stats strong {
  font-size: 1.5rem;
}

.hero-stats span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.source-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
}

.section-heading h2 {
  font-size: 1.05rem;
}

.section-heading p {
  max-width: 720px;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.source-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1rem;
}

.source-card {
  display: flex;
  min-height: 210px;
  flex-direction: column;
  gap: 0.75rem;
}

.source-card h2 {
  font-size: 0.95rem;
  line-height: 1.45;
}

.source-card p {
  flex: 1;
  color: var(--text-secondary);
  font-size: 0.8125rem;
  line-height: 1.55;
}

.source-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.source-footer a {
  color: var(--primary-hover);
}

.library-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.library-card {
  display: flex;
  min-height: 230px;
  flex-direction: column;
  gap: 0.75rem;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.item-meta {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.library-card h2 {
  font-size: 1rem;
  line-height: 1.45;
}

.library-card p {
  flex: 1;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.quality-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.quality-row span {
  padding: 0.2rem 0.5rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.library-card .btn {
  width: fit-content;
}

@media (max-width: 1200px) {
  .library-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .source-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 840px) {
  .library-hero {
    align-items: flex-start;
    flex-direction: column;
  }
  .hero-stats {
    width: 100%;
    min-width: 0;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .library-grid,
  .hero-stats,
  .source-grid {
    grid-template-columns: 1fr;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
