<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">口语练习</h2>
    <p class="mb-4">练习雅思口语 Part&nbsp;2。按照提示准备 1 分钟，然后进行 2 分钟的连续输出。</p>
    <div class="mb-4">
      <label class="block mb-2 font-medium">话题卡：</label>
      <p class="p-3 border">Describe a skill you would like to learn. You should say what it is, why you want to learn it and how you would learn it.</p>
    </div>
    <div class="mb-4">
      <button class="px-4 py-2 rounded bg-primary text-white" @click="startRecording" :disabled="isRecording || hasRecorded">
        {{ isRecording ? '录音中…' : hasRecorded ? '已录音' : '开始录音' }}
      </button>
    </div>
    <div v-if="hasRecorded" class="mb-4">
      <label class="block mb-2 font-medium">录音转写（示例）：</label>
      <textarea v-model="transcript" class="w-full h-40 p-2 border" placeholder="此处显示录音转写文本…"></textarea>
    </div>
    <div v-if="hasRecorded" class="mb-4">
      <h3 class="text-xl font-semibold mb-2">流利度分析</h3>
      <ul>
        <li>停顿时长比例：{{ (analysis.pauseRatio * 100).toFixed(1) }}%</li>
        <li>填充词比例：{{ (analysis.fillerRatio * 100).toFixed(1) }}%</li>
        <li>重复率：{{ (analysis.repeatRatio * 100).toFixed(1) }}%</li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';

const isRecording = ref(false);
const hasRecorded = ref(false);
const transcript = ref('');

const analysis = ref({
  pauseRatio: 0.12,
  fillerRatio: 0.08,
  repeatRatio: 0.05
});

let recordTimer: ReturnType<typeof setTimeout> | null = null;

function startRecording() {
  if (isRecording.value || hasRecorded.value) return;
  isRecording.value = true;
  // Simulate a 2‑minute recording session.  In practice, use Web RTC or
  // MediaRecorder to capture audio and send it to an ASR service.
  recordTimer = setTimeout(() => {
    isRecording.value = false;
    hasRecorded.value = true;
    transcript.value = 'From my perspective, learning to code is an essential skill because…';
  }, 2000);
}

onUnmounted(() => {
  if (recordTimer !== null) clearTimeout(recordTimer);
});
</script>

<style scoped>
textarea {
  resize: vertical;
}
</style>
