<template>
  <Teleport to="body">
    <Transition name="popup">
      <div v-if="visible" class="badge-overlay" @click="visible = false">
        <div class="badge-popup">
          <div class="badge-popup-icon">{{ badge?.icon }}</div>
          <h2 class="badge-popup-title">🏅 徽章解锁！</h2>
          <p class="badge-popup-name">{{ badge?.name }}</p>
          <p class="badge-popup-desc">{{ badge?.description }}</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Badge } from '@/types'

const props = defineProps<{ badge: Badge | null }>()
const visible = ref(false)

watch(() => props.badge, (b) => {
  if (b) {
    visible.value = true
    setTimeout(() => { visible.value = false }, 2500)
  }
})
</script>

<style scoped>
.badge-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.6);
}

.badge-popup {
  text-align: center;
  padding: 2.5rem;
  background: var(--color-surface);
  border: 2px solid var(--color-amber);
  border-radius: var(--radius-lg);
  box-shadow: 0 0 40px rgba(245, 158, 11, 0.3);
  animation: badgeBounce 0.5s ease;
}

@keyframes badgeBounce {
  0% { transform: scale(0.5); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.badge-popup-icon { font-size: 4rem; margin-bottom: 0.5rem; }
.badge-popup-title { font-family: var(--font-display); font-size: 1.25rem; margin-bottom: 0.5rem; color: var(--color-amber); }
.badge-popup-name { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.25rem; }
.badge-popup-desc { font-size: 0.875rem; color: var(--color-text-secondary); }

.popup-enter-active { transition: opacity 0.2s; }
.popup-leave-active { transition: opacity 0.3s; }
.popup-enter-from, .popup-leave-to { opacity: 0; }
</style>
