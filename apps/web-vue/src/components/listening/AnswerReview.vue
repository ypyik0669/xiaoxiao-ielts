<template>
  <div class="card">
    <div class="review-header">
      <h3 class="font-semibold">答案对照</h3>
      <span class="review-score">{{ correct }} / {{ total }} ({{ score }}%)</span>
    </div>
    <div v-for="q in questions" :key="q.id" class="review-item" :class="{ 'review-correct': isCorrect(q), 'review-wrong': !isCorrect(q) }">
      <div class="ri-header">
        <span class="ri-num">Q{{ q.id }}</span>
        <span class="ri-type">{{ q.type }}</span>
        <span class="ri-mark">{{ isCorrect(q) ? '✓' : '✗' }}</span>
      </div>
      <p class="ri-question">{{ q.question }}</p>
      <div class="ri-answers">
        <span class="ri-user">你的答案：{{ q.userAnswer || '（未作答）' }}</span>
        <span class="ri-correct">正确答案：{{ q.correctAnswer }}</span>
      </div>
      <div v-if="!isCorrect(q) && q.synonymNote" class="ri-synonym">
        💡 {{ q.synonymNote }}
      </div>
      <div v-if="!isCorrect(q)" class="ri-error-types">
        <span class="text-xs text-muted">错因：</span>
        <button
          v-for="errType in errorTypes"
          :key="errType"
          class="error-type-btn"
          :class="{ selected: selectedErrors[q.id] === errType }"
          @click="selectError(q.id, errType)"
        >
          {{ errType }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import type { ListeningQuestion } from '@/stores/listening'

defineProps<{
  questions: ListeningQuestion[]
  correct: number
  total: number
  score: number
}>()

const errorTypes = ['没听到', '拼写错误', '同义替换没反应', '来不及写', '口音不适应']
const selectedErrors = reactive<Record<number, string>>({})

function isCorrect(q: ListeningQuestion): boolean {
  return q.userAnswer.trim().toLowerCase() === q.correctAnswer.toLowerCase()
}

function selectError(qId: number, errType: string) {
  selectedErrors[qId] = errType
}
</script>

<style scoped>
.review-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
.review-score { font-family: var(--font-mono); font-weight: 600; color: var(--color-primary-light); }
.review-item { padding: 0.75rem; margin-bottom: 0.5rem; border-radius: var(--radius-sm); background: var(--color-surface-2); border-left: 3px solid var(--color-border); }
.review-correct { border-left-color: var(--color-green); }
.review-wrong { border-left-color: var(--color-red); }
.ri-header { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; }
.ri-num { font-weight: 600; font-size: 0.8125rem; }
.ri-type { font-size: 0.6875rem; color: var(--color-text-muted); }
.ri-mark { margin-left: auto; font-weight: 700; }
.review-correct .ri-mark { color: var(--color-green); }
.review-wrong .ri-mark { color: var(--color-red); }
.ri-question { font-size: 0.8125rem; margin-bottom: 0.375rem; }
.ri-answers { display: flex; gap: 1rem; font-size: 0.75rem; margin-bottom: 0.375rem; }
.ri-user { color: var(--color-text-muted); }
.ri-correct { color: var(--color-green); font-weight: 600; }
.ri-synonym { font-size: 0.75rem; color: var(--color-amber); margin-bottom: 0.375rem; }
.ri-error-types { display: flex; align-items: center; gap: 0.375rem; flex-wrap: wrap; }
.error-type-btn { font-size: 0.6875rem; padding: 2px 8px; border-radius: 4px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text-muted); cursor: pointer; transition: all 0.15s; }
.error-type-btn:hover { border-color: var(--color-primary); color: var(--color-text); }
.error-type-btn.selected { background: rgba(99,102,241,0.15); border-color: var(--color-primary); color: var(--color-primary-light); }
</style>
