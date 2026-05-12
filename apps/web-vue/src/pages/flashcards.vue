<template>
  <section>
    <h2 class="text-2xl font-semibold mb-4">闪卡复习</h2>
    <p class="mb-4">使用间隔重复系统(SRS)巩固词汇和句型。点击卡片查看答案。</p>
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="(card, index) in cards"
        :key="index"
        class="p-4 border rounded shadow-sm cursor-pointer"
        @click="toggleCard(index)"
      >
        <div v-if="!card.showBack">
          <p class="text-lg font-medium">{{ card.front }}</p>
        </div>
        <div v-else>
          <p class="text-lg font-medium">{{ card.back }}</p>
          <p class="text-sm text-gray-500 mt-2">例句：{{ card.example }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive } from 'vue';

interface Flashcard {
  front: string;
  back: string;
  example: string;
  showBack: boolean;
}

const cards = reactive<Flashcard[]>([
  {
    front: 'play a crucial role in',
    back: '在……中起关键作用',
    example: 'Parental support plays a crucial role in children\'s language development.',
    showBack: false
  },
  {
    front: 'a growing body of evidence suggests that',
    back: '越来越多证据表明……',
    example: 'A growing body of evidence suggests that distributed practice is more effective than massed cramming.',
    showBack: false
  },
  {
    front: 'from my perspective',
    back: '在我看来',
    example: 'From my perspective, practical skills should be taught earlier at school.',
    showBack: false
  }
]);

function toggleCard(index: number) {
  cards[index].showBack = !cards[index].showBack;
}
</script>
