<template>
  <div class="card weekly-mock-card">
    <div class="mock-header">
      <span class="mock-title">本周全真模考</span>
      <span class="mock-deadline">周日 23:59 截止</span>
    </div>
    <p class="mock-desc">完成 1 次全真 3 小时模考，包含听力、阅读、写作和口语。</p>
    <div class="mock-rewards">
      <span class="status-pill primary">+50 XP</span>
      <span class="status-pill">三次模考进度</span>
    </div>
    <div v-if="completed" class="mock-done">
      本周模考已完成。
    </div>
    <button v-else class="btn btn-secondary mock-btn" @click="$router.push('/mock-tests')">
      开始模考
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ completed: boolean }>()
</script>

<style scoped>
.weekly-mock-card {
  border-color: rgba(124, 140, 255, 0.22);
}

.mock-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.mock-title {
  font-size: 0.95rem;
  font-weight: 700;
}

.mock-deadline {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.mock-desc {
  margin-bottom: 0.75rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.mock-rewards {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.85rem;
}

.mock-done {
  padding: 0.65rem 0.75rem;
  border: 1px solid rgba(77, 186, 140, 0.24);
  border-radius: var(--radius);
  background: rgba(77, 186, 140, 0.1);
  color: var(--success);
  font-size: 0.875rem;
  text-align: center;
}

.mock-btn {
  width: 100%;
}
</style>
