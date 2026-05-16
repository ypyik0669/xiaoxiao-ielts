<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">阅读练习</h2>
    <p class="mb-4">通过计时练习和 skim/scan 技巧提升您的阅读速度和定位能力。</p>
    <div class="mb-4">
      <button class="px-4 py-2 rounded bg-primary text-white" @click="startTimer" :disabled="timerRunning">
        {{ timerRunning ? '计时中…' : '开始计时' }}
      </button>
      <span v-if="timeLeft > 0" class="ml-4 text-lg font-bold">{{ formattedTime }}</span>
    </div>
    <div class="mb-4">
      <label class="block mb-2 font-medium">阅读材料（示例）：</label>
      <div class="p-3 border h-40 overflow-y-auto">
        <p>Climate change is one of the biggest challenges facing our planet. Over the last century, global temperatures have risen significantly, leading to melting polar ice, rising sea levels and extreme weather events...</p>
      </div>
    </div>
    <div class="mb-4">
      <label class="block mb-2 font-medium">回答区：</label>
      <textarea v-model="responses" class="w-full h-40 p-2 border" placeholder="请在此输入您的答案…"></textarea>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';

const duration = 900; // 15 minutes in seconds as an example
const timeLeft = ref(0);
const timerRunning = ref(false);
const responses = ref('');
let intervalId: ReturnType<typeof setInterval> | null = null;

const formattedTime = computed(() => {
  const minutes = Math.floor(timeLeft.value / 60);
  const seconds = timeLeft.value % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
});

function startTimer() {
  if (timerRunning.value) return;
  timerRunning.value = true;
  timeLeft.value = duration;
  intervalId = setInterval(() => {
    timeLeft.value -= 1;
    if (timeLeft.value <= 0) {
      stopTimer();
    }
  }, 1000);
}

function stopTimer() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
  timerRunning.value = false;
}

onUnmounted(() => {
  stopTimer();
});
</script>

<style scoped>
textarea {
  resize: vertical;
}
</style>
