<template>
  <div class="deck-container" v-if="card">
    <div class="deck-progress">
      <div class="progress-bar"><div class="progress-fill" :style="{ width: progress + '%' }"></div></div>
      <span>{{ currentIdx + 1 }} / {{ total }} · {{ progress }}%</span>
    </div>

    <div
      class="flashcard"
      :class="{ flipped: isFlipped }"
      role="button"
      :tabindex="isFlipped ? -1 : 0"
      :aria-label="isFlipped ? '答案已显示' : '翻开闪卡查看答案'"
      :aria-disabled="isFlipped"
      @click="handleFlipRequest"
      @keydown.enter.prevent="handleFlipRequest"
      @keydown.space.prevent="handleFlipRequest"
    >
      <div class="card-inner">
        <div class="card-face card-front">
          <div class="card-skill-tags">
            <span v-for="tag in card.skillTags" :key="tag" class="skill-tag" :class="`tag-${tag}`">{{ skillLabel(tag) }}</span>
          </div>
          <div class="card-word">
            <template v-if="card.reviewMode === 'cloze'">
              <span class="card-cloze">{{ clozeText }}</span>
            </template>
            <template v-else>
              {{ card.front }}
            </template>
          </div>
          <div class="card-mode">{{ modeLabel }}</div>
          <div class="card-hint">点击卡片查看答案</div>
        </div>

        <div class="card-face card-back">
          <div class="card-back-word">{{ card.back }}</div>
          <div class="card-example">
            <span>例句：</span>
            {{ card.example }}
          </div>
          <div class="card-rating">
            <button class="rating-btn rating-forgot" @click.stop="$emit('rate', 0)">不熟</button>
            <button class="rating-btn rating-hard" @click.stop="$emit('rate', 1)">模糊</button>
            <button class="rating-btn rating-good" @click.stop="$emit('rate', 2)">记得</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="sessionComplete" class="card session-done">
    <span class="completion-mark">Done</span>
    <h2>今日复习完成</h2>
    <p>今天需要复习的词块已经处理完。明天继续按间隔复现。</p>
    <button class="btn btn-secondary" @click="$emit('reset')">重新开始</button>
  </div>

  <div v-else class="card empty-state">
    <h2>今天没有到期词块</h2>
    <p>可以去内容库添加新的写作或口语词块。</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Flashcard, SkillKey } from '@/types'
import { SKILL_LABELS } from '@/types'

const props = defineProps<{
  card: Flashcard | null
  isFlipped: boolean
  currentIdx: number
  total: number
  progress: number
  sessionComplete: boolean
}>()

const emit = defineEmits<{ flip: []; rate: [rating: 0 | 1 | 2]; reset: [] }>()

const modeLabel = computed(() => {
  if (!props.card) return ''
  const modes: Record<string, string> = { cloze: '完型填空', translation: '中译英', audio: '语音跟读' }
  return modes[props.card.reviewMode] ?? ''
})

const clozeText = computed(() => {
  if (!props.card) return ''
  return props.card.example.replace(props.card.front, '________')
})

function skillLabel(k: string): string {
  return SKILL_LABELS[k as SkillKey] ?? k
}

function handleFlipRequest() {
  if (props.isFlipped) return
  emit('flip')
}
</script>

<style scoped>
.deck-container {
  perspective: 1200px;
}

.deck-progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.deck-progress .progress-bar {
  flex: 1;
}

.deck-progress span {
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-family: var(--font-mono);
  white-space: nowrap;
}

.flashcard {
  height: 380px;
  cursor: pointer;
}

.flashcard.flipped {
  cursor: default;
}

.flashcard:focus-visible {
  outline: none;
}

.flashcard:focus-visible .card-face {
  box-shadow: var(--focus-ring);
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 420ms ease;
  transform-style: preserve-3d;
}

.flashcard.flipped .card-inner {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  border: 1px solid rgba(124, 140, 255, 0.22);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(circle at top right, rgba(124, 140, 255, 0.14), transparent 34%),
    var(--surface);
  backface-visibility: hidden;
}

.card-back {
  transform: rotateY(180deg);
}

.card-skill-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.375rem;
  margin-bottom: 1.15rem;
}

.skill-tag {
  padding: 0.22rem 0.5rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.tag-L { border-color: rgba(111, 145, 216, 0.34); color: var(--listening); }
.tag-R { border-color: rgba(142, 123, 216, 0.34); color: var(--reading); }
.tag-W { border-color: rgba(201, 147, 97, 0.34); color: var(--writing); }
.tag-S { border-color: rgba(106, 185, 150, 0.34); color: var(--speaking); }

.card-word {
  max-width: 680px;
  color: var(--text-primary);
  font-size: clamp(1.35rem, 2vw, 2rem);
  font-weight: 700;
  line-height: 1.5;
  text-align: center;
}

.card-cloze {
  color: var(--primary-hover);
  border-bottom: 1px dashed rgba(124, 140, 255, 0.6);
}

.card-mode {
  margin-top: 0.85rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.card-hint {
  margin-top: 0.45rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.card-back-word {
  color: var(--primary-hover);
  font-size: clamp(1.35rem, 2vw, 2rem);
  font-weight: 700;
  text-align: center;
}

.card-example {
  max-width: 620px;
  margin-top: 1rem;
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.7;
  text-align: center;
}

.card-example span {
  color: var(--text-muted);
}

.card-rating {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1.4rem;
}

.rating-btn {
  min-width: 6rem;
  padding: 0.65rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-soft);
  color: var(--text-primary);
  cursor: pointer;
  font-weight: 650;
  transition: transform 140ms ease, border-color 140ms ease, background 140ms ease;
}

.rating-btn:hover {
  transform: translateY(-1px);
}

.rating-forgot { border-color: rgba(226, 93, 106, 0.28); color: var(--danger); }
.rating-hard { border-color: rgba(216, 154, 69, 0.28); color: var(--warning); }
.rating-good { border-color: rgba(77, 186, 140, 0.28); color: var(--success); }

.session-done,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 3rem;
  text-align: center;
}

.completion-mark {
  color: var(--success);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
}

.session-done h2,
.empty-state h2 {
  font-size: 1.2rem;
}

.session-done p,
.empty-state p {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .flashcard {
    height: 420px;
  }
}
</style>
