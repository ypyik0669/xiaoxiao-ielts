<template>
  <div class="card">
    <div class="passage-meta">
      <span class="text-sm font-semibold">{{ title }}</span>
      <span class="text-xs text-muted">{{ wordCount }} 词</span>
    </div>
    <div v-if="isSkimMode" class="skim-banner">
      ⏱ 略读模式 · {{ formattedTime }} · 只看标题和段首句
    </div>
    <div class="passage-content" :class="{ 'skim-mode': isSkimMode }">
      <p v-for="(para, i) in paragraphs" :key="i" class="passage-para" :class="{ dimmed: isSkimMode && !para.isFirstSentence }">
        {{ para.text }}
        <span v-if="isSkimMode && para.isFirstSentence" class="skim-hint"> (段首句)</span>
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
  return props.content.split('\n\n').filter(Boolean).map(para => {
    const sentences = para.split('. ')
    return {
      text: para,
      isFirstSentence: true,
    }
  })
})
</script>

<style scoped>
.passage-meta { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
.skim-banner { padding: 0.5rem; background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.2); border-radius: var(--radius-sm); font-size: 0.8125rem; color: var(--color-amber); margin-bottom: 0.75rem; }
.passage-content { font-size: 0.875rem; line-height: 1.8; color: var(--color-text); }
.passage-content.skim-mode { user-select: none; }
.passage-para { margin-bottom: 0.75rem; }
.passage-para.dimmed { opacity: 0.25; filter: blur(1px); }
.skim-hint { color: var(--color-amber); font-size: 0.6875rem; font-style: italic; }
</style>
