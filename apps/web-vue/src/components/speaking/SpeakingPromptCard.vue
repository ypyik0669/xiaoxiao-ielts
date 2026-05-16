<template>
  <div class="card prompt-card">
    <!-- Part Selector -->
    <div class="part-tabs">
      <button
        v-for="p in parts" :key="p.value"
        class="part-tab"
        :class="{ active: currentPart === p.value }"
        @click="$emit('switchPart', p.value)"
      >
        {{ p.label }}
      </button>
    </div>

    <!-- Cue Card -->
    <div class="cue-card-body">
      <div class="cue-part-badge">Part {{ currentPart }}</div>
      <h2 class="cue-topic">{{ cue.topic }}</h2>
      <ul class="cue-prompts">
        <li v-for="(prompt, i) in cue.prompts" :key="i">{{ prompt }}</li>
      </ul>
      <div v-if="cue.followUps && cue.followUps.length" class="cue-followups">
        <div class="followups-title">Part 3 追问：</div>
        <p v-for="(q, i) in cue.followUps" :key="i" class="followup-item">{{ q }}</p>
      </div>
    </div>

    <!-- Prep Timer -->
    <div v-if="isPreparing" class="prep-section">
      <span class="prep-label">准备时间</span>
      <span class="prep-timer" :class="{ 'prep-urgent': prepTime <= 10 }">{{ formattedPrep }}</span>
    </div>

    <!-- Recording indicator -->
    <div v-if="isRecording" class="recording-indicator">
      <span class="rec-dot"></span>
      <span>录音中 {{ formattedRecord }}</span>
    </div>

    <div class="cue-meta">
      <span class="text-xs text-muted">准备 {{ cue.prepTimeSec }}秒 · 目标 {{ targetTime }}秒</span>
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
  background: linear-gradient(135deg, var(--color-surface), var(--color-surface-2));
}

.part-tabs {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.part-tab {
  flex: 1;
  padding: 0.5rem;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.15s;
  font-family: var(--font-body);
}

.part-tab.active {
  border-color: var(--color-primary);
  color: var(--color-primary-light);
  background: rgba(99, 102, 241, 0.1);
}

.part-tab:hover:not(.active) {
  border-color: var(--color-text-muted);
}

.cue-card-body {
  margin-bottom: 0.75rem;
}

.cue-part-badge {
  display: inline-block;
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-amber);
  background: rgba(245, 158, 11, 0.15);
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.cue-topic {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: var(--color-text);
}

.cue-prompts {
  list-style: none;
  padding: 0;
}

.cue-prompts li {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  padding: 0.25rem 0;
}

.cue-prompts li::before {
  content: '• ';
  color: var(--color-primary-light);
}

.cue-followups {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
}

.followups-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.375rem;
}

.followup-item {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
  font-style: italic;
}

/* Prep section */
.prep-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: rgba(245, 158, 11, 0.08);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: var(--radius-sm);
  margin-bottom: 0.5rem;
}

.prep-label {
  font-size: 0.8125rem;
  color: var(--color-amber);
}

.prep-timer {
  font-family: var(--font-mono);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-amber);
}

.prep-urgent {
  color: var(--color-red);
  animation: timerPulse 1s ease-in-out infinite;
}

/* Recording indicator */
.recording-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  background: rgba(244, 63, 94, 0.08);
  border: 1px solid rgba(244, 63, 94, 0.3);
  border-radius: var(--radius-sm);
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  color: var(--color-red);
}

.rec-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-red);
  animation: pulseGlow 1.5s ease-in-out infinite;
}

.cue-meta {
  margin-top: 0.5rem;
}
</style>
