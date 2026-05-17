<script setup lang="ts">
defineProps<{
  action: { title: string; description: string }
}>()
</script>

<template>
  <div class="next-action card">
    <h3 class="na-header">下一步建议</h3>
    <p class="na-title font-semibold">{{ action.title }}</p>
    <p class="na-desc text-sm text-muted">{{ action.description }}</p>
  </div>
</template>

<style scoped>
.next-action {
  background:
    radial-gradient(circle at top right, rgba(124, 140, 255, 0.12), transparent 34%),
    var(--surface);
  border-color: rgba(124, 140, 255, 0.2);
}

.next-action:hover {
  border-color: rgba(99, 102, 241, 0.45);
}

.na-header {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.na-title {
  font-size: 0.9375rem;
  color: var(--primary-hover);
  margin-bottom: 0.35rem;
  line-height: 1.5;
}

.na-desc {
  line-height: 1.6;
}
</style>
