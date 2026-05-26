<template>
  <div v-if="isAuthPage" class="auth-layout">
    <RouterView />
  </div>
  <div v-else class="app-layout">
    <SidebarNav />
    <div class="app-main">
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
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'

const route = useRoute()
const isAuthPage = computed(() => Boolean(route.meta.publicOnly))
</script>
