<template>
  <div class="card player-card">
    <div class="player-header">
      <div>
        <span class="player-label">{{ statusLabel }}</span>
        <p>浏览器语音朗读 · 单次播放 · 不可回放</p>
      </div>
      <span class="status-pill" :class="{ success: hasPlayed, primary: isPlaying }">{{ formattedCurrent }} / {{ formattedTotal }}</span>
    </div>

    <div class="player-progress">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </div>

    <div class="player-controls">
      <button v-if="!hasPlayed && !isPlaying" class="btn" @click="$emit('play')">
        <AppIcon name="play" />
        开始播放
      </button>
      <button v-if="isPlaying" class="btn btn-stop" @click="$emit('finish')">
        <AppIcon name="stop" />
        结束播放
      </button>
      <button v-if="hasPlayed" class="btn btn-secondary" disabled>
        <AppIcon name="check" />
        已播放完毕
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const props = defineProps<{
  isPlaying: boolean
  hasPlayed: boolean
  currentTime: number
  totalTime: number
}>()

defineEmits<{ play: []; finish: [] }>()

const progressPercent = computed(() =>
  props.totalTime > 0 ? Math.min(100, (props.currentTime / props.totalTime) * 100) : 0
)

const statusLabel = computed(() => {
  if (props.isPlaying) return '播放中'
  if (props.hasPlayed) return '已播放'
  return '准备播放'
})

const formattedCurrent = computed(() => formatTime(props.currentTime))
const formattedTotal = computed(() => formatTime(props.totalTime))

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}
</script>

<style scoped>
.player-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.player-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.player-label {
  font-size: 1rem;
  font-weight: 700;
}

.player-header p {
  margin-top: 0.25rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.player-progress {
  padding: 0.2rem 0;
}

.player-controls {
  display: flex;
  gap: 0.75rem;
}

.btn svg {
  width: 1rem;
  height: 1rem;
}

.btn-stop {
  border-color: rgba(226, 93, 106, 0.35);
  background: rgba(226, 93, 106, 0.12);
  color: var(--danger);
}

.btn-stop:hover {
  background: rgba(226, 93, 106, 0.18);
}

@media (max-width: 768px) {
  .player-header,
  .player-controls {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
