import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Flashcard } from '@/types'
import { updateCard, getDueCards } from '@/services/spacedRepetition'
import { fetchFlashcards, saveFlashcard } from '@/services/dataService'
import { useAuthStore } from '@/stores/supabase-auth'

const SEED_CARDS: Flashcard[] = [
  { id: '001', front: 'play a crucial role in', back: '在……中起关键作用', skillTags: ['W', 'S'], example: 'Education plays a crucial role in social mobility.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '002', front: 'a growing body of evidence suggests that', back: '越来越多的证据表明', skillTags: ['W'], example: 'A growing body of evidence suggests that regular exercise improves mental health.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '003', front: 'have a detrimental effect on', back: '对……产生有害影响', skillTags: ['W'], example: 'Excessive screen time has a detrimental effect on sleep quality.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '004', front: 'from my perspective', back: '在我看来', skillTags: ['S'], example: 'From my perspective, practical skills should be taught earlier.', reviewMode: 'audio', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '005', front: 'it is widely acknowledged that', back: '人们普遍认为', skillTags: ['W'], example: 'It is widely acknowledged that climate change poses a serious threat.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '006', front: 'take into account', back: '考虑到……', skillTags: ['W', 'S'], example: 'We must take into account the long-term consequences.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '007', front: 'a significant proportion of', back: '相当大一部分', skillTags: ['W'], example: 'A significant proportion of students reported feeling stressed.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '008', front: 'in the long run', back: '从长远来看', skillTags: ['S', 'W'], example: 'In the long run, investing in education benefits the entire society.', reviewMode: 'audio', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '009', front: 'pose a threat to', back: '对……构成威胁', skillTags: ['W'], example: 'Rising sea levels pose a threat to coastal communities.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '010', front: 'bridge the gap between', back: '弥合……之间的差距', skillTags: ['W', 'S'], example: 'The program aims to bridge the gap between theory and practice.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '011', front: 'as a matter of fact', back: '事实上', skillTags: ['S'], example: 'As a matter of fact, the data shows a different pattern.', reviewMode: 'audio', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '012', front: 'lead to', back: '导致 / 引起', skillTags: ['W', 'S'], example: 'Lack of exercise can lead to various health problems.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '013', front: 'address the issue of', back: '解决……的问题', skillTags: ['W'], example: 'The government must address the issue of air pollution.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '014', front: 'on the contrary', back: '相反地', skillTags: ['W', 'S'], example: 'On the contrary, evidence suggests the opposite is true.', reviewMode: 'audio', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '015', front: 'be attributed to', back: '归因于……', skillTags: ['W'], example: 'The improvement can be attributed to better teaching methods.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '016', front: 'there is no doubt that', back: '毫无疑问……', skillTags: ['W', 'S'], example: 'There is no doubt that technology has transformed education.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '017', front: 'as far as I am concerned', back: '就我而言', skillTags: ['S'], example: 'As far as I am concerned, the benefits outweigh the drawbacks.', reviewMode: 'audio', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '018', front: 'give rise to', back: '引起 / 造成', skillTags: ['W'], example: 'Rapid urbanization gives rise to numerous social challenges.', reviewMode: 'cloze', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '019', front: 'over the past few decades', back: '在过去的几十年里', skillTags: ['W', 'S'], example: 'Over the past few decades, life expectancy has increased dramatically.', reviewMode: 'translation', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
  { id: '020', front: 'it goes without saying that', back: '不言而喻 / 不用说', skillTags: ['W', 'S'], example: 'It goes without saying that education is the key to success.', reviewMode: 'audio', nextReview: '2026-05-15', intervalDays: 1, easeFactor: 2.5, reviewCount: 0 },
]

export const useFlashcardStore = defineStore('flashcard', () => {
  const cards = ref<Flashcard[]>(SEED_CARDS)
  const currentIndex = ref(0)
  const isFlipped = ref(false)
  const sessionComplete = ref(false)
  const syncError = ref<string | null>(null)

  const dueCards = computed(() => getDueCards(cards.value))
  const dueCount = computed(() => dueCards.value.length)
  const newCount = computed(() => cards.value.filter(c => c.reviewCount === 0).length)
  const masteredCount = computed(() => cards.value.filter(c => c.reviewCount >= 5).length)

  const currentCard = computed(() => {
    if (sessionComplete.value || dueCards.value.length === 0) return null
    return dueCards.value[currentIndex.value] ?? null
  })

  const progress = computed(() => {
    const total = dueCards.value.length
    if (total === 0) return 0
    return Math.round((currentIndex.value / total) * 100)
  })

  function flipCard() { isFlipped.value = true }

  function rateCard(rating: 0 | 1 | 2) {
    const card = currentCard.value
    if (!card) return

    const idx = cards.value.findIndex(c => c.id === card.id)
    if (idx !== -1) {
      cards.value[idx] = updateCard(cards.value[idx], rating)
      saveReviewedCard(cards.value[idx])
    }

    isFlipped.value = false

    // Don't increment currentIndex — the rated card is removed from dueCards,
    // so the next due card naturally shifts into the current position.
    // Session is complete when no more due cards remain at the current index.
    if (currentIndex.value >= dueCards.value.length) {
      sessionComplete.value = true
    }
  }

  function resetSession() {
    currentIndex.value = 0
    isFlipped.value = false
    sessionComplete.value = false
  }

  async function syncFromCloud(userId: string) {
    syncError.value = null
    const cloudCards = await fetchFlashcards(userId)
    if (cloudCards.length > 0) {
      cards.value = mergeCards(SEED_CARDS, cloudCards)
    }
  }

  async function pushToCloud(userId: string) {
    syncError.value = null
    await Promise.all(cards.value.map(card => saveFlashcard(card, userId)))
  }

  function saveReviewedCard(card: Flashcard) {
    const auth = useAuthStore()
    if (!auth.user) return
    saveFlashcard(card, auth.user.id).catch((error) => {
      syncError.value = error instanceof Error ? error.message : 'Flashcard cloud sync failed.'
      console.warn('[flashcard-sync] save:error', { error })
    })
  }

  return {
    cards, currentIndex, isFlipped, sessionComplete, syncError,
    dueCards, dueCount, newCount, masteredCount, currentCard, progress,
    flipCard, rateCard, resetSession, syncFromCloud, pushToCloud,
  }
})

function mergeCards(seedCards: Flashcard[], cloudCards: Flashcard[]) {
  const byId = new Map(seedCards.map(card => [card.id, card]))
  cloudCards.forEach(card => byId.set(card.id, card))
  return Array.from(byId.values())
}
