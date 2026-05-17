<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="visible" class="xp-toast">
        <span class="xp-amount">+{{ amount }} XP</span>
        <span class="xp-label">{{ label }}</span>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ amount: number; label: string }>()
const visible = ref(false)

watch(() => props.amount, (val) => {
  if (val > 0) {
    visible.value = true
    setTimeout(() => { visible.value = false }, 2000)
  }
})
</script>

<style scoped>
.xp-toast {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  padding: 0.75rem 1.25rem;
  background: var(--surface);
  border: 1px solid rgba(124, 140, 255, 0.28);
  border-radius: var(--radius);
  box-shadow: var(--shadow-soft);
  pointer-events: none;
}

.xp-amount {
  font-family: var(--font-display);
  font-size: 1.25rem;
  color: var(--primary-hover);
  line-height: 1;
}

.xp-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.toast-enter-active { animation: fadeInUp 0.3s ease; }
.toast-leave-active { animation: fadeInUp 0.3s ease reverse; }
</style>
