<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">Coach Dashboard</h2>
    <p class="mb-4">陪练者视角：查看学生的完成率、弱项标签并发送鼓励。</p>
    <div class="mb-8">
      <h3 class="text-xl font-semibold mb-2">完成率</h3>
      <p>本周任务完成率：<strong>{{ completionRate }}%</strong></p>
    </div>
    <div class="mb-8">
      <h3 class="text-xl font-semibold mb-2">本周最弱技能</h3>
      <ul>
        <li v-for="tag in weakTags" :key="tag">{{ tag }}</li>
      </ul>
    </div>
    <div class="mb-8">
      <h3 class="text-xl font-semibold mb-2">发送鼓励</h3>
      <textarea v-model="coachMessage" class="w-full h-24 p-2 border mb-2" placeholder="输入您的鼓励话语…"></textarea>
      <button class="px-4 py-2 rounded bg-primary text-white" @click="sendMessage" :disabled="!coachMessage.trim()">发送</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const completionRate = 80;
const weakTags = ['论证展开不足', '填充词过多', 'Not Given 判断失误'];
const coachMessage = ref('');

function sendMessage() {
  alert(`鼓励已发送：${coachMessage.value}`);
  coachMessage.value = '';
}
</script>
