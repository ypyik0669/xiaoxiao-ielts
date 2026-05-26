<script setup lang="ts">
import { computed } from 'vue'
import type { Task } from '@/types'
import { SKILL_COLORS } from '@/types'

const props = defineProps<{
  tasks: Task[]
}>()

const emit = defineEmits<{
  toggle: [id: number]
}>()

const completedCount = computed(() => props.tasks.filter((t) => t.done).length)
const totalCount = computed(() => props.tasks.length)
const percent = computed(() =>
  totalCount.value === 0 ? 0 : Math.round((completedCount.value / totalCount.value) * 100),
)

function handleToggle(id: number) {
  emit('toggle', id)
}

function barColor(skill: Task['skill']): string {
  if (skill === 'vocab') return '#7c8cff'
  return SKILL_COLORS[skill]
}
</script>

<template>
  <div class="card today-task-queue">
    <div class="task-header">
      <span class="header-title font-semibold">今日任务</span>
      <span class="header-count text-sm text-muted">
        {{ completedCount }}/{{ totalCount }} 完成
      </span>
    </div>

    <div class="progress-bar task-progress">
      <div
        class="progress-fill"
        :style="{ width: percent + '%' }"
      ></div>
    </div>

    <div class="task-list">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="task-item"
        :class="{ 'task-done': task.done }"
      >
        <div
          class="task-bar"
          :style="{ backgroundColor: barColor(task.skill) }"
        ></div>

        <div class="task-body">
          <RouterLink class="task-title" :to="task.route">
            {{ task.title }}
          </RouterLink>
          <span class="task-meta text-xs text-muted">{{ task.duration }}</span>
        </div>

        <button
          class="task-toggle"
          :class="{ 'toggle-checked': task.done }"
          type="button"
          :aria-label="task.done ? `标记${task.title}为未完成` : `标记${task.title}为完成`"
          :aria-pressed="task.done"
          @click="handleToggle(task.id)"
        >
          <svg
            v-if="task.done"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.today-task-queue {
  padding: 1.25rem;
}

.task-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.header-title {
  font-size: 1rem;
  color: var(--text-primary);
}

.task-progress {
  margin-bottom: 1rem;
}

.progress-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 2px;
  transition: width 0.4s ease;
}

.task-list {
  display: flex;
  flex-direction: column;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.625rem 0;
  border-bottom: 1px solid var(--border-subtle);
  transition: opacity 0.2s ease;
}

.task-item:last-child {
  border-bottom: none;
}

.task-item:hover {
  background: rgba(255, 255, 255, 0.025);
  margin-left: -0.5rem;
  margin-right: -0.5rem;
  padding-left: 0.5rem;
  padding-right: 0.5rem;
  border-radius: var(--radius-sm);
}

.task-done {
  opacity: 0.5;
}

.task-bar {
  width: 4px;
  min-height: 36px;
  border-radius: 2px;
  align-self: stretch;
  flex-shrink: 0;
}

.task-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.task-title {
  font-size: 0.875rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: text-decoration 0.2s ease;
  text-decoration: none;
}

.task-title:hover {
  color: var(--primary-hover);
}

.task-done .task-title {
  text-decoration: line-through;
  color: var(--color-text-muted);
}

.task-meta {
  line-height: 1;
}

.task-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;
  color: transparent;
}

.task-toggle:hover {
  border-color: var(--primary-hover);
}

.toggle-checked {
  background: var(--success);
  border-color: var(--success);
  color: white;
}

.toggle-checked:hover {
  border-color: var(--success);
  background: var(--success);
}
</style>
