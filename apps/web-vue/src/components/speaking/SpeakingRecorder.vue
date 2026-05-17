<template>
  <div class="card recorder-card">
    <div v-if="!hasRecorded && !isRecording && !isPreparing" class="recorder-idle">
      <button class="btn btn-record" @click="$emit('startPrep')">
        🎤 {{ currentPart === 2 ? '开始准备 (1分钟)' : '开始录音' }}
      </button>
      <p class="text-xs text-muted recorder-hint">
        {{ currentPart === 2 ? 'Part 2 有1分钟准备时间，然后自动开始2分钟录音' : '点击后直接开始录音' }}
      </p>
      <p v-if="error" class="text-xs recorder-error">{{ error }}</p>
    </div>

    <div v-if="isPreparing" class="recorder-idle">
      <button class="btn btn-record" disabled>准备中...</button>
      <p class="text-xs text-muted recorder-hint">倒计时结束后将自动开始录音</p>
    </div>

    <div v-if="isRecording" class="recorder-active">
      <div class="rec-waves">
        <span v-for="i in 5" :key="i" class="wave-bar" :style="{ animationDelay: (i * 0.1) + 's' }"></span>
      </div>
      <div class="rec-status">
        <span class="rec-dot"></span>
        录音中 · {{ formattedTime }}
      </div>
      <button class="btn btn-stop" @click="$emit('stop')">⏹ 停止录音</button>
    </div>

    <div v-if="hasRecorded && !isRecording" class="recorder-done">
      <div class="done-icon">✅</div>
      <div class="done-text">
        {{ isScoring ? 'AI 评分中...' : `录音完成 · ${formattedTime}` }}
      </div>
      <button class="btn" :disabled="isScoring" @click="$emit('retake')">🔄 重新录音</button>
    </div>
  </div>
</template>

<script setup lang="ts">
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
  gap: 0.75rem;
}

.btn-record {
  padding: 1rem 2.5rem;
  font-size: 1.125rem;
  background: var(--color-red);
}

.btn-record:hover {
  background: #f56565;
}

.recorder-hint {
  max-width: 280px;
}

.rec-waves {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 48px;
}

.wave-bar {
  width: 6px;
  background: var(--color-red);
  border-radius: 3px;
  animation: waveAnim 0.6s ease-in-out infinite alternate;
}

@keyframes waveAnim {
  from { height: 12px; }
  to { height: 48px; }
}

.rec-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 1rem;
  color: var(--color-red);
}

.rec-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-red);
  animation: pulseGlow 1.5s ease-in-out infinite;
}

.btn-stop {
  padding: 0.625rem 1.5rem;
  border: 1px solid var(--color-red);
  background: transparent;
  color: var(--color-red);
  border-radius: var(--radius-sm);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-stop:hover {
  background: rgba(244, 63, 94, 0.1);
}

.done-icon {
  font-size: 2rem;
}

.done-text {
  font-size: 1rem;
  font-family: var(--font-mono);
  color: var(--color-green);
  font-weight: 600;
}

.recorder-error {
  color: var(--color-red);
}
</style>
