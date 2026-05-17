<template>
  <div class="card passage-card">
    <div class="passage-meta">
      <h2>{{ title }}</h2>
      <span class="status-pill">{{ wordCount }} 词</span>
    </div>
    <div v-if="isSkimMode" class="skim-banner">
      略读模式 · {{ formattedTime }} · 只看标题和段首句
    </div>
    <div class="passage-content" :class="{ 'skim-mode': isSkimMode }">
      <p
        v-for="(para, i) in paragraphs"
        :key="i"
        class="passage-para"
        :class="{ dimmed: isSkimMode && !para.isFirstSentence }"
      >
        {{ para.text }}
        <span v-if="isSkimMode && para.isFirstSentence" class="skim-hint">段首句</span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title: string
  content: string
  wordCount: number
  isSkimMode: boolean
  formattedTime: string
}>()

const paragraphs = computed(() => {
  return props.content.split('\n\n').filter(Boolean).map(para => ({
    text: para,
    isFirstSentence: true,
  }))
})
</script>

<style scoped>
.passage-card {
  padding: 1.35rem;
}

.passage-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.9rem;
}

.passage-meta h2 {
  font-size: 1.05rem;
}

.skim-banner {
  margin-bottom: 0.9rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid rgba(216, 154, 69, 0.22);
  border-radius: var(--radius);
  background: rgba(216, 154, 69, 0.08);
  color: var(--warning);
  font-size: 0.875rem;
}

.passage-content {
  color: var(--text-primary);
  font-size: 0.95rem;
  line-height: 1.85;
}

.passage-content.skim-mode {
  user-select: none;
}

.passage-para {
  margin-bottom: 0.95rem;
}

.passage-para:last-child {
  margin-bottom: 0;
}

.passage-para.dimmed {
  opacity: 0.28;
  filter: blur(1px);
}

.skim-hint {
  margin-left: 0.45rem;
  color: var(--warning);
  font-size: 0.75rem;
}
</style>
