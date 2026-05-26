<template>
  <div class="page-shell repair-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">补签小游戏</p>
        <h1 class="page-title">用一个排序谜题补回昨天</h1>
        <p class="page-subtitle">只有昨天断签时可以补一次，记录会保存到当前登录账号。</p>
      </div>
      <RouterLink class="btn btn-secondary" to="/profile">查看个人状态</RouterLink>
    </header>

    <section class="repair-grid">
      <article class="card puzzle-panel">
        <div class="panel-title-row">
          <div>
            <p class="page-kicker">Missed date</p>
            <h2>{{ missedDate }}</h2>
          </div>
          <span class="status-pill" :class="{ success: repairAvailable }">
            {{ repairAvailable ? '可补签' : '当前不可补' }}
          </span>
        </div>

        <p class="puzzle-prompt">{{ round.prompt }}</p>

        <div class="selected-row">
          <button
            v-for="(tile, index) in selected"
            :key="`${tile}-${index}`"
            class="tile selected-tile"
            type="button"
            @click="removeTile(index)"
          >
            {{ tile }}
          </button>
          <span v-if="selected.length === 0" class="empty-slot">点击下方词块开始排序</span>
        </div>

        <div class="tile-bank">
          <button
            v-for="(tile, index) in availableTiles"
            :key="`${tile}-${index}`"
            class="tile"
            type="button"
            :disabled="!repairAvailable || solved"
            @click="selectTile(tile)"
          >
            {{ tile }}
          </button>
        </div>

        <div class="action-row">
          <button class="btn btn-secondary" type="button" @click="resetPuzzle">重排</button>
          <button class="btn" type="button" :disabled="!repairAvailable || submitting || solved" @click="submitRepair">
            {{ submitting ? '记录中...' : '提交补签' }}
          </button>
        </div>

        <p v-if="message" class="repair-message" :class="{ error: messageIsError }">
          {{ message }}
        </p>
      </article>

      <aside class="card repair-rules">
        <h2>补签规则</h2>
        <div class="rule-row">
          <span>当前连续</span>
          <strong>{{ gamification.stats.currentStreak }} 天</strong>
        </div>
        <div class="rule-row">
          <span>上次学习</span>
          <strong>{{ gamification.stats.lastStudyDate || '无记录' }}</strong>
        </div>
        <div class="rule-row">
          <span>已补签</span>
          <strong>{{ gamification.stats.repairedDates.length }} 次</strong>
        </div>
        <p>补签只用于恢复昨天的一次断签，不会替代今天的任务。今天仍然需要完成首页任务，才能领取对应红包。</p>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import { useGamificationStore } from '@/stores/gamification'
import { canRepairMissedDate, createPuzzleRound, isPuzzleSolved } from '@/services/streakPuzzle'
import { daysBetween, todayIso } from '@/services/privateStudyPlan'

const dashboard = useDashboardStore()
const gamification = useGamificationStore()

const selected = ref<string[]>([])
const submitting = ref(false)
const solved = ref(false)
const message = ref('')
const messageIsError = ref(false)

const missedDate = computed(() => shiftIsoDate(dashboard.today, -1))
const round = computed(() => createPuzzleRound(missedDate.value))
const repairAvailable = computed(() => {
  const lastStudyDate = gamification.stats.lastStudyDate
  return Boolean(lastStudyDate)
    && daysBetween(lastStudyDate, dashboard.today) === 2
    && canRepairMissedDate(missedDate.value, dashboard.today)
    && !gamification.stats.repairedDates.includes(missedDate.value)
})
const availableTiles = computed(() => {
  const used = selected.value.reduce((counts, tile) => {
    counts.set(tile, (counts.get(tile) ?? 0) + 1)
    return counts
  }, new Map<string, number>())

  return round.value.tiles.filter((tile) => {
    const count = used.get(tile) ?? 0
    if (count <= 0) return true
    used.set(tile, count - 1)
    return false
  })
})

watch(missedDate, resetPuzzle)

function selectTile(tile: string) {
  selected.value.push(tile)
}

function removeTile(index: number) {
  selected.value.splice(index, 1)
  solved.value = false
  message.value = ''
}

function resetPuzzle() {
  selected.value = []
  solved.value = false
  message.value = ''
  messageIsError.value = false
}

async function submitRepair() {
  message.value = ''
  messageIsError.value = false
  if (!repairAvailable.value) {
    message.value = '当前没有可补签的昨天记录。'
    messageIsError.value = true
    return
  }
  if (!isPuzzleSolved(round.value, selected.value)) {
    message.value = '顺序还不对，重新排一下。'
    messageIsError.value = true
    return
  }

  submitting.value = true
  try {
    await gamification.repairMissedDate(missedDate.value, dashboard.today, 100)
    solved.value = true
    message.value = '补签已保存到当前账号。'
  } catch (error) {
    message.value = error instanceof Error ? error.message : '补签保存失败。'
    messageIsError.value = true
  } finally {
    submitting.value = false
  }
}

function shiftIsoDate(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + days)
  return todayIso(date)
}
</script>

<style scoped>
.repair-page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.repair-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 0.45fr);
  gap: 1rem;
  align-items: start;
}

.puzzle-panel,
.repair-rules {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.panel-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.panel-title-row h2,
.repair-rules h2 {
  color: var(--text-primary);
  font-size: 1.25rem;
}

.puzzle-prompt {
  color: var(--text-secondary);
  line-height: 1.6;
}

.selected-row,
.tile-bank {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  min-height: 54px;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: var(--surface-elevated);
}

.tile-bank {
  background: transparent;
}

.tile {
  min-height: 38px;
  padding: 0.45rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
  font-weight: 700;
}

.tile:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.selected-tile {
  border-color: rgba(124, 140, 255, 0.34);
  background: rgba(124, 140, 255, 0.12);
}

.empty-slot,
.repair-message,
.repair-rules p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.repair-message {
  color: var(--success);
}

.repair-message.error {
  color: var(--danger);
}

.action-row {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.rule-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.rule-row span {
  color: var(--text-secondary);
}

.rule-row strong {
  color: var(--text-primary);
}

@media (max-width: 900px) {
  .repair-grid {
    grid-template-columns: 1fr;
  }

  .action-row {
    justify-content: stretch;
  }

  .action-row .btn {
    flex: 1;
  }
}
</style>
