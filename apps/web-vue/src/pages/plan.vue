<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">十周学习计划</h2>
    <p class="mb-4">以下表格概述了建议的十周高强度学习路线。您可以根据自己的进度稍作调整。</p>
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr>
            <th class="border-b p-2">周次</th>
            <th class="border-b p-2">核心目标</th>
            <th class="border-b p-2">每日主线</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="week in weeks" :key="week.week">
            <td class="border-b p-2">第 {{ week.week }} 周</td>
            <td class="border-b p-2">{{ week.goal }}</td>
            <td class="border-b p-2">{{ week.tasks }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
interface WeekPlan {
  week: number;
  goal: string;
  tasks: string;
}

const weeks: WeekPlan[] = [
  {
    week: 1,
    goal: '建基线，拆弱项',
    tasks: '样题拆分、口语录音、写作诊断、词块库启动'
  },
  {
    week: 2,
    goal: '稳定基础流程',
    tasks: '听力笔记模板、阅读 skim/scan、Task2 四段式、Part2 输出'
  },
  {
    week: 3,
    goal: '听读提速',
    tasks: '听力分层复盘、阅读题型专项、高频同义替换'
  },
  {
    week: 4,
    goal: 'Task2 稳定 5.5–6.0',
    tasks: '每日 1 篇 Task2：一稿→反馈→二稿；口语快答'
  },
  {
    week: 5,
    goal: '口语突破 5.0→5.5/6.0',
    tasks: 'Part1 快答、Part2 限时、Part3 扩展；半程模考'
  },
  {
    week: 6,
    goal: 'Task1 + 读写联动',
    tasks: '图表/流程/地图；错题词块转写作；句法拓展'
  },
  {
    week: 7,
    goal: '全科整合',
    tasks: '隔天整卷；隔天弱项训练；闪卡与复盘'
  },
  {
    week: 8,
    goal: '逼近 6.0–6.5',
    tasks: '每周 2 次全真模考；强化二稿重写和口语重录'
  },
  {
    week: 9,
    goal: '最终弱项爆破',
    tasks: '最差两科训练量提升到 60%'
  },
  {
    week: 10,
    goal: '考前定型与减噪',
    tasks: '轻量高质量训练；复训高命中题；睡眠与节奏优化'
  }
];
</script>

<style scoped>
table {
  border-spacing: 0;
}
th,
td {
  border-bottom: 1px solid #ddd;
}
</style>
