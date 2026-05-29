<template>
  <div class="card player-card">
    <div class="player-header">
      <div>
        <span class="player-label">{{ statusLabel }}</span>
        <p>{{ description }}</p>
      </div>
      <span class="status-pill" :class="{ success: hasPlayed, primary: isPlaying }">{{ formattedCurrent }} / {{ formattedTotal }}</span>
    </div>

    <div class="player-progress">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </div>

    <div class="player-controls">
      <button
        v-if="showSeekControls"
        class="btn btn-secondary seek-btn"
        type="button"
        data-testid="audio-seek-back"
        :disabled="currentTime <= 0"
        @click="emit('seek', -5)"
      >
        <AppIcon name="rewind5" />
        后退 5 秒
      </button>
      <button v-if="!hasPlayed && !isPlaying" class="btn" type="button" data-testid="audio-play" @click="emit('play')">
        <AppIcon name="play" />
        {{ playButtonLabel }}
      </button>
      <button
        v-if="isPlaying && canPause"
        class="btn btn-secondary"
        type="button"
        data-testid="audio-pause"
        @click="emit('pause')"
      >
        <AppIcon name="pause" />
        暂停
      </button>
      <button v-if="isPlaying && canFinish" class="btn btn-stop" type="button" @click="emit('finish')">
        <AppIcon name="stop" />
        结束播放
      </button>
      <button
        v-if="showSeekControls"
        class="btn btn-secondary seek-btn"
        type="button"
        data-testid="audio-seek-forward"
        :disabled="currentTime >= totalTime"
        @click="emit('seek', 5)"
      >
        <AppIcon name="forward5" />
        前进 5 秒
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

const props = withDefaults(defineProps<{
  isPlaying: boolean
  hasPlayed: boolean
  currentTime: number
  totalTime: number
  hasStarted?: boolean
  canFinish?: boolean
  canPause?: boolean
  canSeek?: boolean
  description?: string
}>(), {
  hasStarted: false,
  canFinish: true,
  canPause: false,
  canSeek: false,
  description: '专业英文音频 · 可暂停 · 可 5 秒跳转',
})

const emit = defineEmits<{ play: []; pause: []; finish: []; seek: [deltaSeconds: number] }>()

const progressPercent = computed(() =>
  props.totalTime > 0 ? Math.min(100, (props.currentTime / props.totalTime) * 100) : 0
)

const statusLabel = computed(() => {
  if (props.isPlaying) return '播放中'
  if (props.hasPlayed) return '已播放'
  if (props.hasStarted) return '已暂停'
  return '准备播放'
})

const playButtonLabel = computed(() => props.hasStarted ? '继续播放' : '开始播放')
const showSeekControls = computed(() => props.canSeek && !props.hasPlayed && (props.hasStarted || props.isPlaying || props.currentTime > 0))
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
  align-items: center;
  flex-wrap: wrap;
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

.seek-btn {
  min-width: 112px;
}

@media (max-width: 768px) {
  .player-header,
  .player-controls {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
