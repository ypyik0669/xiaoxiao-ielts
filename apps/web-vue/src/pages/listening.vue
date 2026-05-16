<template>
  <div class="listening-page">
    <div class="listening-main">
      <!-- Section Info -->
      <div class="card section-info">
        <h2 class="font-semibold">{{ store.section.title }}</h2>
        <p class="text-sm text-muted">{{ store.section.description }}</p>
      </div>

      <!-- Audio Player -->
      <AudioPlayer
        :isPlaying="store.isPlaying"
        :hasPlayed="store.hasPlayed"
        :currentTime="store.playbackTime"
        :totalTime="store.section.sectionNumber === 4 ? 1800 : 1200"
        @play="handlePlay"
        @finish="store.finishPlaying()"
      />

      <!-- Phase: Notes (during playing) -->
      <div v-if="store.phase === 'playing' || (store.hasPlayed && store.phase === 'answering')" class="card">
        <h3 class="font-semibold mb">笔记区</h3>
        <textarea
          v-model="store.notes"
          class="notes-area"
          :placeholder="store.notesTemplate"
          :disabled="store.phase !== 'playing'"
        ></textarea>
      </div>

      <!-- Phase: Answering -->
      <div v-if="store.phase === 'answering' || store.phase === 'review'" class="card">
        <h3 class="font-semibold mb">作答区</h3>
        <div v-for="q in store.section.questions" :key="q.id" class="question-item">
          <label class="q-label">Q{{ q.id }}. {{ q.question }} ({{ q.type }})</label>
          <input
            v-model="q.userAnswer"
            class="q-input"
            :disabled="store.phase === 'review'"
            :placeholder="'输入你的答案…'"
          />
        </div>
        <button
          v-if="store.phase === 'answering'"
          class="btn"
          @click="store.submitAnswers()"
          :disabled="store.section.questions.some(q => !q.userAnswer.trim())"
        >
          提交答案
        </button>
      </div>

      <!-- Phase: Review -->
      <AnswerReview
        v-if="store.phase === 'review'"
        :questions="store.section.questions"
        :correct="store.correctCount"
        :total="store.totalCount"
        :score="store.score"
      />

      <button v-if="store.phase === 'review'" class="btn" @click="store.resetSession()" style="background: var(--color-surface-2); color: var(--color-text);">
        重新练习
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted } from 'vue'
import { useListeningStore } from '@/stores/listening'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'
import AnswerReview from '@/components/listening/AnswerReview.vue'

const store = useListeningStore()
let playInterval: ReturnType<typeof setInterval> | null = null

function handlePlay() {
  store.startPlaying()
  playInterval = setInterval(() => {
    store.tick()
    // Simulate: auto-finish after ~15 seconds for demo
  }, 1000)
  // Auto-finish after 15 seconds for demo purposes
  setTimeout(() => {
    if (store.isPlaying) {
      store.finishPlaying()
      if (playInterval) clearInterval(playInterval)
    }
  }, 15000)
}

onUnmounted(() => {
  if (playInterval) clearInterval(playInterval)
})
</script>

<style scoped>
.listening-page { max-width: 900px; }
.listening-main { display: flex; flex-direction: column; gap: 1rem; }
.mb { margin-bottom: 0.75rem; }
.notes-area { width: 100%; min-height: 200px; padding: 0.75rem; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); font-family: var(--font-mono); font-size: 0.8125rem; line-height: 1.6; resize: vertical; }
.notes-area:focus { outline: none; border-color: var(--color-primary); }
.question-item { margin-bottom: 0.75rem; }
.q-label { display: block; font-size: 0.8125rem; margin-bottom: 0.25rem; }
.q-input { width: 100%; padding: 0.5rem; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); font-size: 0.875rem; }
.q-input:focus { outline: none; border-color: var(--color-primary); }
.q-input:disabled { opacity: 0.5; }
</style>
