<template>
  <div class="page-shell flashcards-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">闪卡复习</p>
        <h1 class="page-title">今晚只复习最该回看的词块。</h1>
        <p class="page-subtitle">
          以写作和口语能直接用出来为目标，不做机械背词。
        </p>
      </div>
    </header>

    <section class="fc-stats">
      <div class="card fc-stat">
        <span class="fc-stat-value">{{ store.dueCount }}</span>
        <span class="fc-stat-label">待复习</span>
      </div>
      <div class="card fc-stat">
        <span class="fc-stat-value">{{ store.newCount }}</span>
        <span class="fc-stat-label">新词块</span>
      </div>
      <div class="card fc-stat">
        <span class="fc-stat-value">{{ store.masteredCount }}</span>
        <span class="fc-stat-label">已掌握</span>
      </div>
    </section>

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
.flashcards-page {
  max-width: 920px;
  margin: 0 auto;
}

.fc-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.fc-stat {
  padding: 1rem;
  text-align: center;
}

.fc-stat-value {
  display: block;
  color: var(--primary-hover);
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.fc-stat-label {
  display: block;
  margin-top: 0.35rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
}

@media (max-width: 768px) {
  .fc-stats { grid-template-columns: 1fr; }
}
</style>
