<template>
  <div class="card exam-sheet">
    <div class="sheet-header">
      <div>
        <h2>{{ title }}</h2>
        <p>{{ answeredCount }}/{{ questions.length }} answered</p>
      </div>
      <span class="status-pill" :class="{ success: unansweredCount === 0, primary: unansweredCount > 0 }">
        {{ unansweredCount === 0 ? 'Complete' : `${unansweredCount} unanswered` }}
      </span>
    </div>

    <div class="question-grid" aria-label="question navigation">
      <button
        v-for="question in questions"
        :key="question.id"
        class="question-dot"
        :class="{ answered: question.answered }"
        type="button"
        @click="$emit('jump', question.id)"
      >
        {{ question.label ?? question.id }}
      </button>
    </div>

    <div class="sheet-actions">
      <button class="btn btn-secondary" type="button" @click="reviewOpen = true">Review</button>
      <button class="btn" type="button" :disabled="readonly" @click="requestSubmit">{{ submitLabel }}</button>
    </div>

    <div v-if="reviewOpen || confirmOpen" class="exam-modal-backdrop" role="dialog" aria-modal="true">
      <div class="card exam-modal">
        <div class="modal-header">
          <div>
            <span class="status-pill primary">{{ confirmOpen ? 'Submit' : 'Review' }}</span>
            <h3>{{ confirmOpen ? '确认提交本部分？' : '答题检查' }}</h3>
          </div>
          <button class="btn btn-secondary" type="button" @click="closeModal">关闭</button>
        </div>

        <p class="modal-copy">
          {{ unansweredCount === 0 ? '所有题目都已填写。' : `还有 ${unansweredCount} 题未填写，提交后会按当前答案进入结果。` }}
        </p>

        <div class="review-list">
          <button
            v-for="question in questions"
            :key="question.id"
            type="button"
            :class="{ answered: question.answered }"
            @click="jumpFromModal(question.id)"
          >
            <span>{{ question.label ?? `Q${question.id}` }}</span>
            <strong>{{ question.answered ? '已答' : '未答' }}</strong>
          </button>
        </div>

        <div v-if="confirmOpen" class="modal-actions">
          <button class="btn btn-secondary" type="button" @click="closeModal">返回修改</button>
          <button class="btn" type="button" @click="confirmSubmit">确认提交</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

export interface ExamQuestionStatus {
  id: number | string
  label?: string
  answered: boolean
}

const props = withDefaults(defineProps<{
  title?: string
  questions: ExamQuestionStatus[]
  submitLabel?: string
  readonly?: boolean
}>(), {
  title: 'Answer Sheet',
  submitLabel: 'Submit',
  readonly: false,
})

const emit = defineEmits<{
  submit: []
  jump: [id: number | string]
}>()

const reviewOpen = ref(false)
const confirmOpen = ref(false)
const answeredCount = computed(() => props.questions.filter(question => question.answered).length)
const unansweredCount = computed(() => props.questions.length - answeredCount.value)

function requestSubmit() {
  confirmOpen.value = true
  reviewOpen.value = false
}

function confirmSubmit() {
  closeModal()
  emit('submit')
}

function jumpFromModal(id: number | string) {
  closeModal()
  emit('jump', id)
}

function closeModal() {
  reviewOpen.value = false
  confirmOpen.value = false
}
</script>

<style scoped>
.exam-sheet {
  display: grid;
  gap: 0.85rem;
}

.sheet-header,
.sheet-actions,
.modal-header,
.modal-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.sheet-header h2 {
  font-size: 1rem;
}

.sheet-header p,
.modal-copy {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.question-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.4rem;
}

.question-dot,
.review-list button {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-elevated);
  color: var(--text-muted);
  cursor: pointer;
  font: inherit;
}

.question-dot {
  min-height: 34px;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
}

.question-dot.answered,
.review-list button.answered {
  border-color: rgba(82, 196, 143, 0.36);
  color: var(--success);
}

.exam-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(2, 4, 10, 0.72);
  backdrop-filter: blur(10px);
}

.exam-modal {
  width: min(620px, 100%);
  display: grid;
  gap: 1rem;
}

.modal-header h3 {
  margin-top: 0.55rem;
  font-size: 1.15rem;
}

.review-list {
  display: grid;
  max-height: 360px;
  overflow: auto;
  gap: 0.5rem;
}

.review-list button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 0.75rem;
  text-align: left;
}

.review-list strong {
  font-size: 0.8125rem;
}

.btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .sheet-header,
  .sheet-actions,
  .modal-header,
  .modal-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .question-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
