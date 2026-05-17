<template>
  <nav class="bottom-nav-mobile">
    <RouterLink
      v-for="item in mobileNav"
      :key="item.to"
      :to="item.to"
      class="bottom-nav-item"
      active-class="bottom-nav-active"
    >
      <span class="bottom-nav-icon">{{ item.icon }}</span>
      <span class="bottom-nav-label">{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'

const mobileNav = [
  { to: '/', icon: '📊', label: '首页' },
  { to: '/library', icon: '🗂️', label: '题库' },
  { to: '/writing', icon: '✍️', label: '写作' },
  { to: '/speaking', icon: '🎤', label: '口语' },
  { to: '/review', icon: '🔍', label: '复盘' },
]
</script>

<style scoped>
.bottom-nav-mobile {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  display: none;
  justify-content: space-around;
  align-items: center;
  z-index: 200;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  backdrop-filter: blur(12px);
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 0.25rem 0.5rem;
  color: var(--color-text-muted);
  font-size: 0.625rem;
  font-family: var(--font-body);
  transition: color 0.2s ease;
  text-decoration: none;
}

.bottom-nav-item:hover {
  color: var(--color-text-secondary);
}

.bottom-nav-active {
  color: var(--color-primary-light);
}

.bottom-nav-active .bottom-nav-icon {
  filter: drop-shadow(0 0 6px rgba(99, 102, 241, 0.5));
}

.bottom-nav-icon {
  font-size: 1.25rem;
  transition: filter 0.2s ease;
}

.bottom-nav-label {
  font-size: 0.625rem;
  letter-spacing: 0.3px;
}
</style>
