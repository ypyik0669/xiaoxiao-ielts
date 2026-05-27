import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Flashcard } from '@/types'
import { XP_RULES } from '@/types'
import { updateCard, getDueCards } from '@/services/spacedRepetition'
import { fetchFlashcards, logStudySession, saveFlashcard } from '@/services/dataService'
import { useAuthStore } from '@/stores/supabase-auth'
import { useGamificationStore } from '@/stores/gamification'
import { debugWarn } from '@/services/debugLog'

export const useFlashcardStore = defineStore('flashcard', () => {
  const activeUserId = ref<string | null>(null)
  const cards = ref<Flashcard[]>([])
  const currentIndex = ref(0)
  const isFlipped = ref(false)
  const sessionComplete = ref(false)
  const sessionLogged = ref(false)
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

  async function rateCard(rating: 0 | 1 | 2) {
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
      await recordCompletedSession()
    }
  }

  function resetSession() {
    currentIndex.value = 0
    isFlipped.value = false
    sessionComplete.value = false
    sessionLogged.value = false
  }

  async function syncFromCloud(userId: string) {
    activeUserId.value = userId
    syncError.value = null
    const cloudCards = await fetchFlashcards(userId)
    if (activeUserId.value !== userId) return
    cards.value = cloudCards
    resetSession()
  }

  async function pushToCloud(userId: string) {
    activeUserId.value = userId
    syncError.value = null
    await Promise.all(cards.value.map(card => saveFlashcard(card, userId)))
  }

  function connectCloudUser(userId: string | null) {
    activeUserId.value = userId
    syncError.value = null
    cards.value = []
    resetSession()
  }

  function saveReviewedCard(card: Flashcard) {
    const auth = useAuthStore()
    if (!auth.user) return
    saveFlashcard(card, auth.user.id).catch((error) => {
      syncError.value = error instanceof Error ? error.message : 'Flashcard cloud sync failed.'
      debugWarn('[flashcard-sync] save:error', { error })
    })
  }

  async function recordCompletedSession() {
    if (sessionLogged.value) return
    sessionLogged.value = true
    const auth = useAuthStore()
    const gamification = useGamificationStore()

    if (!auth.user) {
      gamification.logActivity('flashcard_session')
      return
    }

    try {
      await logStudySession(auth.user.id, 'vocab', 10, XP_RULES.flashcard_session, {
        requestId: `flashcard-${crypto.randomUUID()}`,
      })
      await gamification.syncFromCloud(auth.user.id)
    } catch (error) {
      sessionLogged.value = false
      syncError.value = error instanceof Error ? error.message : 'Flashcard study session sync failed.'
      debugWarn('[flashcard-session] save:error', { error })
    }
  }

  return {
    cards, currentIndex, isFlipped, sessionComplete, syncError,
    dueCards, dueCount, newCount, masteredCount, currentCard, progress,
    flipCard, rateCard, resetSession, connectCloudUser, syncFromCloud, pushToCloud,
  }
})
