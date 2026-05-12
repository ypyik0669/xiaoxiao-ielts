<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">复盘中心</h2>
    <p class="mb-4">查看您的误差日志并识别需要重点突破的技能标签。</p>
    <div class="mb-8">
      <h3 class="text-xl font-semibold mb-2">最近错误记录</h3>
      <ul>
        <li v-for="log in errorLogs" :key="log.id" class="mb-2 p-2 border rounded">
          <strong>{{ log.skill }}：</strong>
          {{ log.tag }} — {{ log.description }}
        </li>
      </ul>
    </div>
    <div class="mb-8">
      <h3 class="text-xl font-semibold mb-2">弱项热力图</h3>
      <p class="text-sm text-gray-500">（热力图将在此显示不同标签的出现频率）</p>
    </div>
  </section>
</template>

<script setup lang="ts">
interface ErrorLog {
  id: number;
  skill: string;
  tag: string;
  description: string;
}

const errorLogs: ErrorLog[] = [
  { id: 1, skill: '写作', tag: '论证展开不足', description: '主体段缺乏解释层次' },
  { id: 2, skill: '阅读', tag: 'Not Given 判断失误', description: '未能区分 Not Given 与 False' },
  { id: 3, skill: '口语', tag: '填充词过多', description: '频繁使用 um、uh 等填充词' }
];
</script>
