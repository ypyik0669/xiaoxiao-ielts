<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">设置</h2>
    <p class="mb-4">调整您的目标和偏好。</p>
    <div class="mb-4">
      <label class="block mb-2 font-medium">目标分数：</label>
      <select v-model="targetBand" class="p-2 border">
        <option v-for="band in bandOptions" :key="band" :value="band">{{ band }}</option>
      </select>
    </div>
    <div class="mb-4">
      <label class="block mb-2 font-medium">考试日期：</label>
      <input type="date" v-model="examDate" class="p-2 border" />
    </div>
    <div class="mb-4">
      <button class="px-4 py-2 rounded bg-primary text-white" @click="saveSettings">保存</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const bandOptions = ['5.5', '6.0', '6.5', '7.0'];
const targetBand = ref('6.5');
const examDate = ref('');

function saveSettings() {
  alert(`已保存目标分数 ${targetBand.value} 和考试日期 ${examDate.value}`);
}
</script>
