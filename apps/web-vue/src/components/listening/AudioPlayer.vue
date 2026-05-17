<template>
  <div class="card player-card">
    <div class="player-header">
      <span class="player-label">{{ isPlaying ? '🔊 播放中' : hasPlayed ? '✅ 已播放' : '🎵 准备播放' }}</span>
      <span class="text-sm text-muted">浏览器语音朗读 · 单次播放 · 不可回放</span>
    </div>
    <div class="player-bar">
      <div class="player-progress">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <span class="player-time text-xs text-muted">{{ formattedCurrent }} / {{ formattedTotal }}</span>
    </div>
    <div class="player-controls">
      <button v-if="!hasPlayed && !isPlaying" class="btn" @click="$emit('play')">▶ 开始播放</button>
      <button v-if="isPlaying" class="btn btn-stop" @click="$emit('finish')">⏹ 结束播放</button>
      <button v-if="hasPlayed" class="btn" disabled>已播放完毕</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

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

const formattedCurrent = computed(() => formatTime(props.currentTime))
const formattedTotal = computed(() => formatTime(props.totalTime))

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}
</script>

<style scoped>
.player-card { text-align: center; }
.player-header { display: flex; justify-content: space-between; margin-bottom: 0.75rem; }
.player-label { font-weight: 600; }
.player-bar { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; }
.player-progress { flex: 1; height: 6px; background: var(--color-border); border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--color-primary); border-radius: 3px; transition: width 0.3s linear; }
.player-time { font-family: var(--font-mono); white-space: nowrap; }
.btn-stop { background: var(--color-red); }
</style>
