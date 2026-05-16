<template>
  <div class="deck-container" v-if="card">
    <!-- Progress -->
    <div class="deck-progress">
      <div class="progress-bar"><div class="progress-fill" :style="{ width: progress + '%' }"></div></div>
      <span class="text-xs text-muted">{{ currentIdx + 1 }} / {{ total }} · {{ progress }}%</span>
    </div>

    <!-- Card -->
    <div class="flashcard" :class="{ flipped: isFlipped }" @click="!isFlipped ? $emit('flip') : null">
      <div class="card-inner">
        <!-- Front -->
        <div class="card-front">
          <div class="card-skill-tags">
            <span v-for="tag in card.skillTags" :key="tag" class="skill-tag" :class="`tag-${tag}`">{{ skillLabel(tag) }}</span>
          </div>
          <div class="card-word">
            <!-- Cloze mode: show blank -->
            <template v-if="card.reviewMode === 'cloze'">
              <span class="card-cloze">{{ clozeText }}</span>
            </template>
            <template v-else>
              {{ card.front }}
            </template>
          </div>
          <div class="card-mode">{{ modeLabel }}</div>
          <div class="card-hint">点击翻转查看答案</div>
        </div>

        <!-- Back -->
        <div class="card-back">
          <div class="card-back-word">{{ card.back }}</div>
          <div class="card-example">
            <span class="example-label">例句：</span>
            {{ card.example }}
          </div>
          <div class="card-rating">
            <button class="rating-btn rating-forgot" @click.stop="$emit('rate', 0)">忘了</button>
            <button class="rating-btn rating-hard" @click.stop="$emit('rate', 1)">模糊</button>
            <button class="rating-btn rating-good" @click.stop="$emit('rate', 2)">记得</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Session Complete -->
  <div v-else-if="sessionComplete" class="card session-done">
    <div class="done-icon">🎉</div>
    <h3 class="font-semibold">今日复习完成！</h3>
    <p class="text-sm text-muted">你已经复习了今天所有的词块，明天继续加油！</p>
    <button class="btn" @click="$emit('reset')">重新开始</button>
  </div>

  <!-- No due cards -->
  <div v-else class="card">
    <p class="text-sm text-muted text-center">今日没有需要复习的词块，明天再来！</p>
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

defineEmits<{ flip: []; rate: [rating: 0 | 1 | 2]; reset: [] }>()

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
</script>

<style scoped>
.deck-container { perspective: 1000px; }
.deck-progress { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
.deck-progress .progress-bar { flex: 1; }
.deck-progress .progress-fill { height: 100%; background: var(--color-primary); border-radius: 2px; transition: width 0.3s; }

.flashcard { cursor: pointer; height: 320px; }
.flashcard.flipped { cursor: default; }
.card-inner { position: relative; width: 100%; height: 100%; transition: transform 0.5s ease; transform-style: preserve-3d; }
.flashcard.flipped .card-inner { transform: rotateY(180deg); }

.card-front, .card-back {
  position: absolute; inset: 0; backface-visibility: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 2rem; border-radius: var(--radius-lg);
  background: linear-gradient(145deg, var(--color-surface), var(--color-surface-2));
  border: 1px solid var(--color-border);
}

.card-back { transform: rotateY(180deg); }

.card-skill-tags { display: flex; gap: 0.375rem; margin-bottom: 1rem; }
.skill-tag { font-size: 0.625rem; font-weight: 600; padding: 2px 8px; border-radius: 4px; color: white; }
.tag-L { background: var(--color-listening); }
.tag-R { background: var(--color-reading); }
.tag-W { background: var(--color-writing); }
.tag-S { background: var(--color-speaking); }

.card-word { font-family: var(--font-mono); font-size: 1.5rem; font-weight: 700; text-align: center; line-height: 1.5; color: var(--color-text); margin-bottom: 0.75rem; }
.card-cloze { color: var(--color-primary-light); border-bottom: 2px dashed var(--color-primary); padding: 0 0.5rem; }
.card-mode { font-size: 0.6875rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; }
.card-hint { font-size: 0.75rem; color: var(--color-text-muted); }

.card-back-word { font-size: 1.5rem; font-weight: 700; color: var(--color-primary-light); margin-bottom: 1rem; }
.card-example { font-size: 0.8125rem; color: var(--color-text-secondary); text-align: center; line-height: 1.6; margin-bottom: 1.5rem; max-width: 500px; }
.example-label { color: var(--color-text-muted); }

.card-rating { display: flex; gap: 0.75rem; }
.rating-btn { padding: 0.625rem 1.5rem; border-radius: var(--radius-sm); border: none; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: all 0.15s; color: white; }
.rating-forgot { background: var(--color-red); }
.rating-hard { background: var(--color-amber); }
.rating-good { background: var(--color-green); }
.rating-btn:hover { transform: translateY(-2px); }

.session-done { text-align: center; padding: 3rem; }
.session-done .done-icon { font-size: 3rem; margin-bottom: 1rem; }
.session-done .btn { margin-top: 1rem; }

@media (max-width: 768px) { .card-word, .card-back-word { font-size: 1.125rem; } .flashcard { height: 360px; } }
</style>
