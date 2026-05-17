<template>
  <Teleport to="body">
    <Transition name="popup">
      <div v-if="visible" class="badge-overlay" @click="visible = false">
        <div class="badge-popup">
          <span class="badge-marker">Progress</span>
          <h2 class="badge-popup-title">学习目标达成</h2>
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
  background: rgba(0, 0, 0, 0.6);
}

.badge-popup {
  max-width: 360px;
  padding: 2rem;
  border: 1px solid rgba(124, 140, 255, 0.28);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  text-align: center;
}

.badge-marker {
  color: var(--primary-hover);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.badge-popup-title {
  margin-top: 0.5rem;
  font-size: 1.1rem;
}

.badge-popup-name {
  margin-top: 0.7rem;
  font-size: 1.25rem;
  font-weight: 700;
}

.badge-popup-desc {
  margin-top: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.popup-enter-active,
.popup-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
