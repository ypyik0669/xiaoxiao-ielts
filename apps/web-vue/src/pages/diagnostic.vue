<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">基线诊断</h2>
    <p class="mb-4">
      在开始学习计划之前，我们需要了解您的当前水平。本诊断会包含听、读、写、说四项的简短测试。
    </p>
    <p class="mb-8">
      完成诊断后，系统将生成您的四科画像和弱项排序，并为您制定个性化的十周计划。
    </p>
    <button class="px-4 py-2 rounded bg-primary text-white" @click="startDiagnostic">
      开始诊断
    </button>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();

function startDiagnostic() {
  // In a real application, this would kick off a multi‑step diagnostic.
  // For now we simply navigate to the plan page.
  router.push('/plan');
}
</script>

<style scoped>
.bg-primary {
  background-color: var(--primary);
}
</style>
