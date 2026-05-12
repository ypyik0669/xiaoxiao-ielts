<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">写作练习</h2>
    <p class="mb-4">练习雅思写作 Task&nbsp;2。请先完成一稿，然后查看评分提示后重写二稿。</p>
    <div class="mb-4">
      <label class="block mb-2 font-medium">题目：</label>
      <p class="p-3 border">Universities should focus more on employable skills than academic theory. To what extent do you agree or disagree?</p>
    </div>
    <div class="mb-4">
      <label class="block mb-2 font-medium">一稿：</label>
      <textarea v-model="draftOne" class="w-full h-40 p-2 border" placeholder="请在此输入您的第一稿…"></textarea>
    </div>
    <div class="mb-4">
      <button class="px-4 py-2 rounded bg-primary text-white" @click="scoreDraft" :disabled="hasScored || !draftOne.trim()">
        生成评分
      </button>
    </div>
    <div v-if="hasScored" class="mb-4">
      <h3 class="text-xl font-semibold mb-2">评分反馈</h3>
      <ul>
        <li v-for="item in feedback" :key="item.dimension" class="mb-1">
          <strong>{{ item.dimension }} {{ item.score.toFixed(1) }}：</strong>
          {{ item.comment }}
        </li>
      </ul>
    </div>
    <div v-if="hasScored" class="mb-4">
      <label class="block mb-2 font-medium">二稿：</label>
      <textarea v-model="draftTwo" class="w-full h-40 p-2 border" placeholder="根据反馈重写您的文章…"></textarea>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface FeedbackItem {
  dimension: string;
  score: number;
  comment: string;
}

const draftOne = ref('');
const draftTwo = ref('');
const feedback = ref<FeedbackItem[]>([]);
const hasScored = ref(false);

function scoreDraft() {
  // In a real app, call an AI scoring API here.  We fake a rubric response.
  feedback.value = [
    { dimension: '任务回应', score: 5.5, comment: '立场明确，但论证展开不足' },
    { dimension: '连贯衔接', score: 5.5, comment: '段落结构清晰，但衔接词过于重复' },
    { dimension: '词汇资源', score: 5.0, comment: '词类变换不足，重复率高' },
    { dimension: '语法范围与准确性', score: 5.0, comment: '简单句稳定，复杂句错误率高' }
  ];
  hasScored.value = true;
}
</script>

<style scoped>
textarea {
  resize: vertical;
}
</style>
