<template>
  <nav class="bottom-nav-mobile">
    <RouterLink
      v-for="item in mobileNav"
      :key="item.to"
      :to="item.to"
      class="bottom-nav-item"
      active-class="bottom-nav-active"
    >
      <AppIcon class="bottom-nav-icon" :name="item.icon" />
      <span class="bottom-nav-label">{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'

const mobileNav = [
  { to: '/', icon: 'home', label: '首页' },
  { to: '/library', icon: 'library', label: '题库' },
  { to: '/writing', icon: 'pen', label: '写作' },
  { to: '/speaking', icon: 'mic', label: '口语' },
  { to: '/review', icon: 'review', label: '复盘' },
]
</script>

<style scoped>
.bottom-nav-mobile {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 200;
  display: none;
  height: 68px;
  align-items: center;
  justify-content: space-around;
  border-top: 1px solid var(--border-subtle);
  background: rgba(11, 14, 21, 0.92);
  backdrop-filter: blur(18px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.bottom-nav-item {
  display: flex;
  min-width: 56px;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.4rem 0.5rem;
  border-radius: 12px;
  color: var(--text-muted);
  font-size: 0.75rem;
  transition: background 140ms ease, color 140ms ease;
}

.bottom-nav-item:hover,
.bottom-nav-active {
  background: rgba(124, 140, 255, 0.1);
  color: var(--text-primary);
}

.bottom-nav-icon {
  width: 1.15rem;
  height: 1.15rem;
}

.bottom-nav-active .bottom-nav-icon {
  color: var(--primary-hover);
}
</style>
