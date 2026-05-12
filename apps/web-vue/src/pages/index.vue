<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">今日任务</h2>
    <ul class="mb-8">
      <li v-for="task in tasks" :key="task.id" class="mb-2 flex justify-between items-center">
        <span>{{ task.title }}</span>
        <span class="text-sm text-gray-500">{{ task.duration }}</span>
      </li>
    </ul>
    <h2 class="text-2xl font-semibold mb-4">预测分数</h2>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div v-for="skill in predictedBands" :key="skill.name" class="p-4 rounded-lg border shadow-sm">
        <h3 class="font-medium">{{ skill.name }}</h3>
        <p class="text-3xl font-bold">{{ skill.score }}</p>
      </div>
    </div>
    <h2 class="text-2xl font-semibold mb-4">弱项雷达</h2>
    <div class="mb-8">
      <!-- Placeholder for radar chart; integrate Chart.js or another charting library later -->
      <p class="text-sm text-gray-500">（雷达图将在此显示您的听、读、写、说四项强弱对比）</p>
    </div>
    <h2 class="text-2xl font-semibold mb-4">连续学习天数</h2>
    <p>当前连续学习：<strong>{{ streak }}</strong> 天</p>
  </section>
</template>

<script setup lang="ts">
// This is the home dashboard page.  It surfaces the most important
// information at a glance: today's tasks, predicted band scores and a radar
// chart of strengths/weaknesses.  Static placeholder data is used for now.

interface Task {
  id: number;
  title: string;
  duration: string;
}

const tasks: Task[] = [
  { id: 1, title: '听力 Section 3 计时练习', duration: '35 分钟' },
  { id: 2, title: '写作 Task 2 一稿', duration: '40 分钟' },
  { id: 3, title: '写作二稿重写', duration: '20 分钟' },
  { id: 4, title: '口语 Part 2 重录', duration: '12 分钟' }
];

const predictedBands = [
  { name: '听力', score: '5.5' },
  { name: '阅读', score: '5.0' },
  { name: '写作', score: '5.0' },
  { name: '口语', score: '5.5' }
];

const streak = 7;
</script>

<style scoped>
section {
  display: flex;
  flex-direction: column;
}
</style>
