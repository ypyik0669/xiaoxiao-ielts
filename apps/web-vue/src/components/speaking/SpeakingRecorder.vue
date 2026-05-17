<template>
  <div class="card recorder-card">
    <div v-if="!hasRecorded && !isRecording && !isPreparing" class="recorder-idle">
      <button class="btn btn-record" @click="$emit('startPrep')">
        <AppIcon name="mic" />
        {{ currentPart === 2 ? '开始准备（1 分钟）' : '开始录音' }}
      </button>
      <p>
        {{ currentPart === 2 ? 'Part 2 有 1 分钟准备时间，随后自动开始 2 分钟录音。' : '点击后直接开始录音。' }}
      </p>
      <p v-if="error" class="recorder-error">{{ error }}</p>
    </div>

    <div v-if="isPreparing" class="recorder-idle">
      <button class="btn btn-record" disabled>准备中...</button>
      <p>倒计时结束后将自动开始录音。</p>
    </div>

    <div v-if="isRecording" class="recorder-active">
      <div class="rec-waves">
        <span v-for="i in 5" :key="i" class="wave-bar" :style="{ animationDelay: (i * 0.1) + 's' }"></span>
      </div>
      <div class="rec-status">
        <span class="rec-dot"></span>
        录音中 · {{ formattedTime }}
      </div>
      <button class="btn btn-stop" @click="$emit('stop')">
        <AppIcon name="stop" />
        停止录音
      </button>
    </div>

    <div v-if="hasRecorded && !isRecording" class="recorder-done">
      <span class="status-pill success">录音完成</span>
      <div class="done-text">
        {{ isScoring ? 'AI 正在评分...' : `录音时长 · ${formattedTime}` }}
      </div>
      <button class="btn btn-secondary" :disabled="isScoring" @click="$emit('retake')">
        <AppIcon name="refresh" />
        重新录音
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'

defineProps<{
  isRecording: boolean
  isPreparing: boolean
  hasRecorded: boolean
  isScoring: boolean
  error: string | null
  formattedTime: string
  currentPart: number
}>()

defineEmits<{
  startPrep: []
  stop: []
  retake: []
}>()
</script>

<style scoped>
.recorder-card {
  text-align: center;
}

.recorder-idle,
.recorder-active,
.recorder-done {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
}

.btn-record {
  min-width: 13rem;
  padding: 0.85rem 1.4rem;
  border-color: rgba(124, 140, 255, 0.36);
}

.btn svg {
  width: 1rem;
  height: 1rem;
}

.recorder-idle p {
  max-width: 360px;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.rec-waves {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 48px;
}

.wave-bar {
  width: 6px;
  border-radius: 999px;
  background: var(--danger);
  animation: waveAnim 0.7s ease-in-out infinite alternate;
}

.rec-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--danger);
  font-family: var(--font-mono);
  font-size: 1rem;
}

.rec-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: var(--danger);
  animation: pulseGlow 1.5s ease-in-out infinite;
}

.btn-stop {
  border-color: rgba(226, 93, 106, 0.35);
  background: rgba(226, 93, 106, 0.12);
  color: var(--danger);
}

.btn-stop:hover {
  background: rgba(226, 93, 106, 0.18);
}

.done-text {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 650;
}

.recorder-error {
  color: var(--danger) !important;
}

@keyframes waveAnim {
  from { height: 12px; }
  to { height: 48px; }
}
</style>
