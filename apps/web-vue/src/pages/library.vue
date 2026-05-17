<template>
  <section class="library-page">
    <div class="library-hero">
      <div>
        <span class="eyebrow">离线内容库</span>
        <h1>四个月训练内容，全部在这里</h1>
        <p>按技能、主题和训练形式自由刷题，也可以继续跟随首页的每日计划。</p>
      </div>
      <div class="hero-stats">
        <div><strong>{{ stats.writingTask2 + stats.writingTask1 }}</strong><span>写作题</span></div>
        <div><strong>{{ stats.speaking }}</strong><span>口语组</span></div>
        <div><strong>{{ stats.reading + stats.listening }}</strong><span>听读材料</span></div>
      </div>
    </div>

    <div class="library-toolbar">
      <button
        v-for="skill in skills"
        :key="skill.key"
        class="skill-chip"
        :class="{ active: activeSkill === skill.key }"
        @click="activeSkill = skill.key"
      >
        {{ skill.label }}
      </button>
    </div>

    <div class="library-grid">
      <article v-for="item in visibleItems" :key="item.id" class="library-card">
        <div class="card-top">
          <span class="item-kind">{{ item.kind }}</span>
          <span class="item-meta">{{ item.meta }}</span>
        </div>
        <h2>{{ item.title }}</h2>
        <p>{{ item.description }}</p>
        <RouterLink class="btn" :to="item.route">开始</RouterLink>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  getLibraryStats,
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
  })),
  ...speakingCueSets.slice(0, 24).map(cue => ({
    id: cue.id,
    skill: 'speaking' as const,
    kind: `Part ${cue.part}`,
    meta: `${cue.targetTimeSec} 秒`,
    title: cue.topic,
    description: cue.prompts[0],
    route: '/speaking',
  })),
  ...readingPassages.slice(0, 18).map(passage => ({
    id: passage.id,
    skill: 'reading' as const,
    kind: 'Passage',
    meta: `${passage.wordCount} 词`,
    title: passage.title,
    description: passage.content.split('\n')[0],
    route: '/reading',
  })),
  ...listeningSections.slice(0, 18).map(section => ({
    id: section.id,
    skill: 'listening' as const,
    kind: `Section ${section.sectionNumber}`,
    meta: `${section.questions.length} 题`,
    title: section.title,
    description: section.description,
    route: '/listening',
  })),
]

const visibleItems = computed(() => {
  if (activeSkill.value === 'all') return items
  return items.filter(item => item.skill === activeSkill.value)
})
</script>

<style scoped>
.library-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.library-hero {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  padding: 1.75rem;
  border: 1px solid rgba(129, 140, 248, 0.2);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(circle at top right, rgba(99, 102, 241, 0.18), transparent 34%),
    linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(18, 18, 26, 0.95));
}

.eyebrow {
  color: var(--color-primary-light);
  font-size: 0.75rem;
}

.library-hero h1 {
  margin-top: 0.4rem;
  font-size: 1.8rem;
}

.library-hero p {
  margin-top: 0.55rem;
  color: var(--color-text-secondary);
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(88px, 1fr));
  gap: 0.75rem;
  align-self: flex-end;
}

.hero-stats div {
  padding: 0.75rem;
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.03);
}

.hero-stats strong,
.hero-stats span {
  display: block;
}

.hero-stats strong {
  font-size: 1.5rem;
}

.hero-stats span {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.library-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.skill-chip {
  padding: 0.45rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  color: var(--color-text-secondary);
  background: transparent;
  cursor: pointer;
}

.skill-chip.active {
  color: var(--color-text);
  border-color: rgba(129, 140, 248, 0.35);
  background: rgba(99, 102, 241, 0.12);
}

.library-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.library-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 220px;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
}

.card-top {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

.library-card h2 {
  font-size: 1rem;
}

.library-card p {
  flex: 1;
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.library-card .btn {
  width: fit-content;
}

@media (max-width: 1100px) {
  .library-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .library-hero {
    flex-direction: column;
  }

  .hero-stats,
  .library-grid {
    grid-template-columns: 1fr;
  }
}
</style>
