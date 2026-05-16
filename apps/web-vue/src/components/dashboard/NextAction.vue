<script setup lang="ts">
defineProps<{
  action: { title: string; description: string }
}>()
</script>

<template>
  <div class="next-action card">
    <h3 class="na-header">📌 今天优先做什么</h3>
    <p class="na-title font-semibold">{{ action.title }}</p>
    <p class="na-desc text-sm text-muted">{{ action.description }}</p>
  </div>
</template>

<style scoped>
.next-action {
  background: linear-gradient(
    135deg,
    rgba(99, 102, 241, 0.12) 0%,
    rgba(99, 102, 241, 0.04) 100%
  );
  border-color: rgba(99, 102, 241, 0.3);
}

.next-action:hover {
  border-color: rgba(99, 102, 241, 0.45);
}

.na-header {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 0.5rem;
}

.na-title {
  font-size: 0.9375rem;
  color: var(--color-primary-light);
  margin-bottom: 0.35rem;
  line-height: 1.5;
}

.na-desc {
  line-height: 1.6;
}
</style>
