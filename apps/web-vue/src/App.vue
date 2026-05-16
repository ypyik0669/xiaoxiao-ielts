<template>
  <div class="app-layout">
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
import { RouterView } from 'vue-router'
</script>
