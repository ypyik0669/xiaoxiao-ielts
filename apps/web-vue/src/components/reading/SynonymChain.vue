<template>
  <div class="card" v-if="synonyms.length">
    <h3 class="font-semibold mb-sm">同义替换链</h3>
    <div v-for="(syn, i) in synonyms" :key="i" class="syn-pair">
      <span class="syn-original">{{ syn.original }}</span>
      <span class="syn-arrow">→</span>
      <span class="syn-replacement">{{ syn.replacement }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ synonyms: { original: string; replacement: string }[] }>()
</script>

<style scoped>
.mb-sm { margin-bottom: 0.5rem; }
.syn-pair { display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0; font-family: var(--font-mono); font-size: 0.8125rem; }
.syn-original { color: var(--color-text-secondary); }
.syn-arrow { color: var(--color-primary-light); }
.syn-replacement { color: var(--color-amber); font-weight: 600; }
</style>
