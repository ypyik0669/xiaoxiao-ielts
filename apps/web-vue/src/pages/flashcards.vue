<template>
  <div class="flashcards-page">
    <div class="fc-stats">
      <div class="fc-stat">
        <span class="fc-stat-value">{{ store.dueCount }}</span>
        <span class="fc-stat-label">待复习</span>
      </div>
      <div class="fc-stat">
        <span class="fc-stat-value">{{ store.newCount }}</span>
        <span class="fc-stat-label">新词</span>
      </div>
      <div class="fc-stat">
        <span class="fc-stat-value">{{ store.masteredCount }}</span>
        <span class="fc-stat-label">已掌握</span>
      </div>
    </div>

    <FlashcardDeck
      :card="store.currentCard"
      :isFlipped="store.isFlipped"
      :currentIdx="store.currentIndex"
      :total="store.dueCards.length"
      :progress="store.progress"
      :sessionComplete="store.sessionComplete"
      @flip="store.flipCard()"
      @rate="handleRate"
      @reset="store.resetSession()"
    />
  </div>
</template>

<script setup lang="ts">
import { useFlashcardStore } from '@/stores/flashcard'
import FlashcardDeck from '@/components/flashcards/FlashcardDeck.vue'

const store = useFlashcardStore()

function handleRate(rating: 0 | 1 | 2) {
  store.rateCard(rating)
}
</script>

<style scoped>
.flashcards-page { max-width: 700px; margin: 0 auto; }
.fc-stats { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
.fc-stat { flex: 1; padding: 0.75rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); text-align: center; }
.fc-stat-value { display: block; font-family: var(--font-display); font-size: 1.5rem; color: var(--color-primary-light); }
.fc-stat-label { font-size: 0.6875rem; color: var(--color-text-muted); text-transform: uppercase; }
</style>
