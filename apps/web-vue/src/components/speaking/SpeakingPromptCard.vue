<template>
  <div class="hero-panel prompt-card">
    <div class="part-tabs">
      <button
        v-for="p in parts"
        :key="p.value"
        class="part-tab"
        :class="{ active: currentPart === p.value }"
        @click="$emit('switchPart', p.value)"
      >
        {{ p.label }}
      </button>
    </div>

    <div class="cue-card-body">
      <span class="status-pill primary">Part {{ currentPart }}</span>
      <h2 class="cue-topic">{{ cue.topic }}</h2>
      <ul class="cue-prompts">
        <li v-for="(prompt, i) in cue.prompts" :key="i">{{ prompt }}</li>
      </ul>
      <div v-if="cue.followUps && cue.followUps.length" class="cue-followups">
        <div class="followups-title">Part 3 追问</div>
        <p v-for="(q, i) in cue.followUps" :key="i" class="followup-item">{{ q }}</p>
      </div>
    </div>

    <div v-if="isPreparing" class="prep-section">
      <span>准备时间</span>
      <strong :class="{ 'prep-urgent': prepTime <= 10 }">{{ formattedPrep }}</strong>
    </div>

    <div v-if="isRecording" class="recording-indicator">
      <span class="rec-dot"></span>
      <span>录音中 {{ formattedRecord }}</span>
    </div>

    <div class="cue-meta">
      <span>准备 {{ cue.prepTimeSec }} 秒 · 目标 {{ targetTime }} 秒</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CueCard } from '@/stores/speaking'

defineProps<{
  currentPart: 1 | 2 | 3
  cue: CueCard
  isPreparing: boolean
  prepTime: number
  formattedPrep: string
  isRecording: boolean
  formattedRecord: string
  targetTime: number
}>()

defineEmits<{
  switchPart: [part: 1 | 2 | 3]
}>()

const parts = [
  { value: 1 as const, label: 'Part 1 · 快答' },
  { value: 2 as const, label: 'Part 2 · 限时' },
  { value: 3 as const, label: 'Part 3 · 扩展' },
]
</script>

<style scoped>
.prompt-card {
  padding: 1.25rem;
}

.prompt-card > * {
  position: relative;
  z-index: 1;
}

.part-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
  margin-bottom: 1.1rem;
}

.part-tab {
  min-height: 2.25rem;
  padding: 0.45rem 0.7rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.03);
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 0.8125rem;
  transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
}

.part-tab:hover,
.part-tab.active {
  border-color: rgba(124, 140, 255, 0.36);
  background: rgba(124, 140, 255, 0.12);
  color: var(--text-primary);
}

.cue-topic {
  margin-top: 0.9rem;
  font-size: clamp(1.2rem, 1.8vw, 1.55rem);
  line-height: 1.3;
}

.cue-prompts {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: 0.9rem;
  padding-left: 1rem;
  color: var(--text-secondary);
  font-size: 0.925rem;
}

.cue-prompts li::marker {
  color: var(--primary-hover);
}

.cue-followups {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-subtle);
}

.followups-title {
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 650;
}

.followup-item {
  margin-top: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.prep-section,
.recording-indicator {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
  padding: 0.8rem;
  border-radius: var(--radius);
}

.prep-section {
  border: 1px solid rgba(216, 154, 69, 0.22);
  background: rgba(216, 154, 69, 0.08);
}

.prep-section span {
  color: var(--warning);
  font-size: 0.8125rem;
}

.prep-section strong {
  color: var(--warning);
  font-family: var(--font-mono);
  font-size: 1.35rem;
}

.prep-urgent {
  color: var(--danger) !important;
}

.recording-indicator {
  justify-content: flex-start;
  border: 1px solid rgba(226, 93, 106, 0.25);
  background: rgba(226, 93, 106, 0.08);
  color: var(--danger);
}

.rec-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: var(--danger);
  animation: pulseGlow 1.5s ease-in-out infinite;
}

.cue-meta {
  margin-top: 0.75rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
}

@media (max-width: 768px) {
  .part-tabs {
    grid-template-columns: 1fr;
  }
}
</style>
