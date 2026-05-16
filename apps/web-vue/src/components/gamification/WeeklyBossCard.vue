<template>
  <div class="card boss-card">
    <div class="boss-header">
      <span class="boss-title">⚔️ 本周 Boss 战</span>
      <span class="boss-deadline">周日 23:59 截止</span>
    </div>
    <p class="boss-desc">完成 1 次全真 3 小时模考（含 L + R + W + S）</p>
    <div class="boss-rewards">
      <span class="boss-xp">+50 XP</span>
      <span class="boss-badge">🏆 Boss 猎人徽章</span>
    </div>
    <div v-if="completed" class="boss-done">
      ✅ 本周已完成！休息一下吧。
    </div>
    <button v-else class="btn boss-btn" @click="$router.push('/mock-tests')">
      开始 Boss 战
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ completed: boolean }>()
</script>

<style scoped>
.boss-card {
  background: linear-gradient(135deg, rgba(244,63,94,0.08), rgba(245,158,11,0.05));
  border-color: rgba(244,63,94,0.2);
}
.boss-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.boss-title { font-weight: 600; font-size: 0.9375rem; }
.boss-deadline { font-size: 0.6875rem; color: var(--color-text-muted); }
.boss-desc { font-size: 0.8125rem; color: var(--color-text-secondary); margin-bottom: 0.5rem; }
.boss-rewards { display: flex; gap: 0.75rem; margin-bottom: 0.75rem; }
.boss-xp { font-family: var(--font-mono); font-size: 0.8125rem; color: var(--color-amber); font-weight: 600; }
.boss-badge { font-size: 0.75rem; color: var(--color-text-secondary); }
.boss-done { padding: 0.5rem; background: rgba(16,185,129,0.1); border-radius: var(--radius-sm); font-size: 0.8125rem; color: var(--color-green); text-align: center; }
.boss-btn { width: 100%; background: var(--color-red); }
.boss-btn:hover { background: #f56565; }
</style>
