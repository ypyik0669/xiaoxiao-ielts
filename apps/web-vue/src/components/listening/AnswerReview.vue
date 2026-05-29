<template>
  <div class="card answer-review">
    <div class="review-header">
      <h2>答案对照</h2>
      <span class="status-pill primary">{{ correct }} / {{ total }} ({{ score }}%)</span>
    </div>
    <div
      v-for="q in questions"
      :key="q.id"
      class="review-item"
      :class="{ 'review-correct': isCorrect(q), 'review-wrong': !isCorrect(q) }"
    >
      <div class="ri-header">
        <span class="ri-num">Q{{ q.id }}</span>
        <span class="ri-type">{{ q.type }}</span>
        <span class="ri-mark">{{ isCorrect(q) ? '正确' : '复盘' }}</span>
      </div>
      <p class="ri-question">{{ q.question }}</p>
      <div class="ri-answers">
        <span class="ri-user">你的答案：{{ q.userAnswer || '未作答' }}</span>
        <span v-if="q.correctAnswer" class="ri-correct">正确答案：{{ q.correctAnswer }}</span>
        <span v-else class="ri-secure">服务器已完成判分，正式环境不下发答案文本。</span>
      </div>
      <div v-if="!isCorrect(q) && q.synonymNote" class="ri-synonym">
        {{ q.synonymNote }}
      </div>
      <div v-if="!isCorrect(q)" class="ri-error-types">
        <span class="error-label">错因</span>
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
import type { ListeningReviewQuestion } from '@/services/objectiveAnswerKeys'

defineProps<{
  questions: ListeningReviewQuestion[]
  correct: number
  total: number
  score: number
}>()

const errorTypes = ['没听到', '拼写错误', '同义替换没反应', '来不及写', '口音不适应']
const selectedErrors = reactive<Record<number, string>>({})

function isCorrect(q: ListeningReviewQuestion): boolean {
  return q.isCorrect
}

function selectError(qId: number, errType: string) {
  selectedErrors[qId] = errType
}
</script>

<style scoped>
.answer-review {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.review-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.25rem;
}

.review-header h2 {
  font-size: 1rem;
}

.review-item {
  padding: 0.85rem;
  border: 1px solid var(--border-subtle);
  border-left-width: 3px;
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}

.review-correct { border-left-color: var(--success); }
.review-wrong { border-left-color: var(--danger); }

.ri-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.ri-num {
  font-size: 0.875rem;
  font-weight: 700;
}

.ri-type,
.ri-mark,
.error-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.ri-mark {
  margin-left: auto;
  font-weight: 700;
}

.review-correct .ri-mark { color: var(--success); }
.review-wrong .ri-mark { color: var(--danger); }

.ri-question {
  margin-bottom: 0.45rem;
  color: var(--text-primary);
  font-size: 0.875rem;
}

.ri-answers {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 0.45rem;
  font-size: 0.8125rem;
}

.ri-user { color: var(--text-muted); }
.ri-correct {
  color: var(--success);
  font-weight: 650;
}

.ri-secure {
  color: var(--text-muted);
}

.ri-synonym {
  margin-bottom: 0.45rem;
  color: var(--warning);
  font-size: 0.8125rem;
}

.ri-error-types {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.error-type-btn {
  padding: 0.22rem 0.55rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.75rem;
  transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
}

.error-type-btn:hover,
.error-type-btn.selected {
  border-color: rgba(124, 140, 255, 0.32);
  background: rgba(124, 140, 255, 0.1);
  color: var(--primary-hover);
}
</style>
