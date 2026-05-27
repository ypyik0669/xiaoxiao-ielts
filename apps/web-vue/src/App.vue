<template>
  <div v-if="isAuthPage" class="auth-layout">
    <RouterView />
  </div>
  <div v-else class="app-layout">
    <SidebarNav />
    <div class="app-main">
      <div v-if="syncWarning" class="sync-warning-banner" role="alert" :aria-label="tr('app.syncWarningLabel')">
        {{ syncWarning }}
      </div>
      <div class="app-content">
        <RouterView />
      </div>
    </div>
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import SidebarNav from '@/components/layout/SidebarNav.vue'
import BottomNav from '@/components/layout/BottomNav.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import { useFlashcardStore } from '@/stores/flashcard'
import { useGamificationStore } from '@/stores/gamification'
import { applyThemePreference, readThemePreference } from '@/services/theme'
import { applyLocale, readLocalePreference, t, type Locale } from '@/services/i18n'

const route = useRoute()
const isAuthPage = computed(() => Boolean(route.meta.publicOnly))
const dashboard = useDashboardStore()
const flashcards = useFlashcardStore()
const gamification = useGamificationStore()
const syncWarning = computed(() =>
  dashboard.syncError || flashcards.syncError || gamification.syncError
)
const locale = ref<Locale>(readLocalePreference())
const tr = (key: Parameters<typeof t>[1], params?: Parameters<typeof t>[2]) => t(locale.value, key, params)

let mediaQuery: MediaQueryList | null = null
const syncTheme = () => applyThemePreference(readThemePreference())

onMounted(() => {
  syncTheme()
  applyLocale(locale.value)
  if (typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', syncTheme)
  }
  window.addEventListener('storage', syncTheme)
})

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener('change', syncTheme)
  window.removeEventListener('storage', syncTheme)
})
</script>

<style scoped>
.sync-warning-banner {
  margin: 1rem auto 0;
  width: min(100% - 2rem, 1160px);
  padding: 0.8rem 1rem;
  border: 1px solid var(--warning-banner-border);
  border-radius: var(--radius);
  background: var(--warning-banner-background);
  color: var(--danger);
  font-size: 0.9rem;
  font-weight: 700;
}
</style>
