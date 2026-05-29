<template>
  <svg
    class="app-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="path in paths" :key="path" :d="path" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ name: string }>()

const iconPaths: Record<string, string[]> = {
  home: ['M3 10.5 12 3l9 7.5', 'M5 10v10h14V10', 'M9 20v-6h6v6'],
  diagnostic: ['M9 3v5l-4 7a4 4 0 0 0 3.5 6h7a4 4 0 0 0 3.5-6l-4-7V3', 'M8 3h8', 'M8 14h8'],
  plan: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  library: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z'],
  exam: ['M8 3h8l4 4v14H4V3h4z', 'M14 3v5h5', 'M8 13h8', 'M8 17h5'],
  headphones: ['M4 14v-2a8 8 0 0 1 16 0v2', 'M4 14h4v6H6a2 2 0 0 1-2-2v-4z', 'M20 14h-4v6h2a2 2 0 0 0 2-2v-4z'],
  book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z', 'M4 5.5v16'],
  pen: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 19v3', 'M8 22h8'],
  review: ['M11 4H4v16h16v-7', 'M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4 9.5-9.5z'],
  cards: ['M8 4h10a2 2 0 0 1 2 2v12', 'M4 8h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4V8z'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  settings: ['M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M19.4 15a1.8 1.8 0 0 0 .36 1.98l.04.05-1.8 3.12-.07-.02a1.8 1.8 0 0 0-2.04.18l-.06.05a1.8 1.8 0 0 0-.62 1.66V22h-3.6l-.01-.08a1.8 1.8 0 0 0-1.25-1.4l-.08-.02a1.8 1.8 0 0 0-1.9.5l-.05.06-3.12-1.8.02-.07a1.8 1.8 0 0 0-.18-2.04l-.05-.06A1.8 1.8 0 0 0 2 16.47V12.9l.08-.01a1.8 1.8 0 0 0 1.4-1.25l.02-.08a1.8 1.8 0 0 0-.5-1.9l-.06-.05 1.8-3.12.07.02a1.8 1.8 0 0 0 2.04-.18l.06-.05A1.8 1.8 0 0 0 7.53 4V3.9h3.6l.01.08a1.8 1.8 0 0 0 1.25 1.4l.08.02a1.8 1.8 0 0 0 1.9-.5l.05-.06 3.12 1.8-.02.07a1.8 1.8 0 0 0 .18 2.04l.05.06a1.8 1.8 0 0 0 1.66.62h.09v3.6l-.08.01A1.8 1.8 0 0 0 19.4 15z'],
  streak: ['M12 2s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3.5 3-5-.2 2 .7 3.2 2 4 1.8-2 2-5 0-8z'],
  user: ['M20 21a8 8 0 0 0-16 0', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  play: ['M8 5v14l11-7-11-7z'],
  pause: ['M8 5v14', 'M16 5v14'],
  stop: ['M6 6h12v12H6z'],
  rewind5: ['M11 19 3 12l8-7v14z', 'M21 19l-8-7 8-7v14z'],
  forward5: ['M13 5l8 7-8 7V5z', 'M3 5l8 7-8 7V5z'],
  refresh: ['M21 12a9 9 0 0 0-15-6.7L3 8', 'M3 3v5h5', 'M3 12a9 9 0 0 0 15 6.7L21 16', 'M16 16h5v5'],
  check: ['M20 6 9 17l-5-5'],
}

const paths = computed(() => iconPaths[props.name] ?? iconPaths.home)
</script>

<style scoped>
.app-icon {
  width: 1em;
  height: 1em;
  flex: 0 0 auto;
}
</style>
