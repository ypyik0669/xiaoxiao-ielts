<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">听力练习</h2>
    <p class="mb-4">此页面模拟雅思听力机考界面：只有一次播放机会，请在播放过程中记录关键词。</p>
    <div class="mb-4">
      <button class="px-4 py-2 rounded bg-primary text-white" @click="startSession" :disabled="isPlaying">
        {{ isPlaying ? '播放中…' : '开始播放' }}
      </button>
    </div>
    <div class="mb-4">
      <label class="block mb-2 font-medium">笔记区：</label>
      <textarea v-model="notes" class="w-full h-40 p-2 border" placeholder="播放时记录关键词…" :disabled="!isPlaying"></textarea>
    </div>
    <div class="mb-4">
      <label class="block mb-2 font-medium">回答区：</label>
      <textarea v-model="answers" class="w-full h-40 p-2 border" placeholder="完成播放后填写答案…" :disabled="isPlaying"></textarea>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const isPlaying = ref(false);
const notes = ref('');
const answers = ref('');

function startSession() {
  if (isPlaying.value) return;
  isPlaying.value = true;
  // In a real app, audio would be streamed here.  We simulate a 30‑second
  // session after which the user can enter answers.
  setTimeout(() => {
    isPlaying.value = false;
  }, 30000);
}
</script>

<style scoped>
textarea {
  resize: vertical;
}
</style>
