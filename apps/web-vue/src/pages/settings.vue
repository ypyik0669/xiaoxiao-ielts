<template>
  <section class="page-shell settings-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">私人设置</p>
        <h1 class="page-title">私人备考设置</h1>
        <p class="page-subtitle">
          {{ profileSummary }}
        </p>
      </div>
    </header>

    <div class="settings-layout">
      <main class="settings-main">
        <div class="card cloud-card">
          <div class="cloud-header">
            <div>
              <h2>云端同步</h2>
              <p>
                {{ auth.isLoggedIn ? `已登录：${auth.user?.email}` : '登录后可以把私人计划和今日进度同步到 Supabase。' }}
              </p>
            </div>
            <span class="status-pill" :class="{ success: auth.isLoggedIn }">
              {{ auth.isLoggedIn ? '已连接' : '未登录' }}
            </span>
          </div>

          <div v-if="!auth.isLoggedIn" class="auth-grid">
            <label class="field">
              <span>邮箱</span>
              <input v-model="email" class="input" type="email" placeholder="private@example.com" />
            </label>
            <label class="field">
              <span>密码</span>
              <input v-model="password" class="input" type="password" placeholder="至少 6 位" />
            </label>
            <div class="cloud-actions">
              <button class="btn" :disabled="auth.loading" @click="signIn">登录</button>
              <button class="btn btn-secondary" :disabled="auth.loading" @click="signUp">注册</button>
            </div>
          </div>

          <div v-else class="cloud-actions">
            <button class="btn" :disabled="cloudBusy" @click="pushCloud">上传本地计划</button>
            <button class="btn btn-secondary" :disabled="cloudBusy" @click="pullCloud">从云端恢复</button>
            <button class="btn btn-secondary" :disabled="cloudBusy" @click="signOut">退出登录</button>
          </div>
          <p v-if="cloudMessage" class="cloud-message">{{ cloudMessage }}</p>
        </div>

        <div class="card profile-card">
          <h2>学习者资料</h2>
          <div class="settings-grid">
            <label class="field">
              <span>学习者称呼</span>
              <input v-model="form.learnerName" class="input" />
            </label>

            <label class="field">
              <span>当前水平</span>
              <select v-model.number="form.currentBand" class="input">
                <option v-for="band in currentBandOptions" :key="band" :value="band">{{ band }}</option>
              </select>
            </label>

            <label class="field">
              <span>目标分数</span>
              <select v-model.number="form.targetBand" class="input">
                <option v-for="band in targetBandOptions" :key="band" :value="band">{{ band }}</option>
              </select>
            </label>

            <label class="field">
              <span>预计考试日期</span>
              <input v-model="form.examDate" type="date" class="input" />
            </label>

            <label class="field">
              <span>白天学习时段</span>
              <input v-model="form.daytimeBlock" class="input" />
            </label>

            <label class="field">
              <span>睡前学习时段</span>
              <input v-model="form.eveningBlock" class="input" />
            </label>

            <label class="field">
              <span>睡觉时间</span>
              <input v-model="form.sleepTime" class="input" />
            </label>
          </div>
        </div>
      </main>

      <aside class="right-rail">
        <div class="card weak-section">
          <h2>需要加强的科目</h2>
          <div class="weak-grid">
            <label v-for="skill in skillOptions" :key="skill.key" class="weak-option">
              <input
                v-model="form.weakSkills"
                type="checkbox"
                :value="skill.key"
              />
              <span>{{ skill.label }}</span>
            </label>
          </div>
        </div>

        <div class="card actions-card">
          <h2>保存计划</h2>
          <p>保存后首页、学习计划和今日任务会按新目标重新生成。</p>
          <button class="btn" :disabled="settingsBusy" @click="saveSettings">保存并重新生成任务</button>
          <button class="btn btn-secondary" :disabled="settingsBusy" @click="resetSettings">恢复默认私人计划</button>
          <span v-if="savedMessage" class="saved-msg">{{ savedMessage }}</span>
        </div>

        <div class="card ai-health-card">
          <h2>Gemini 口语状态</h2>
          <p>检查 Supabase Edge Function、Gemini API key 和口语/备用评分模型是否可以正常响应。</p>
          <button class="btn btn-secondary" :disabled="healthChecking || !auth.isLoggedIn" @click="runHealthCheck">
            {{ healthChecking ? '检查中...' : '检查 Gemini 连接' }}
          </button>
          <div v-if="aiHealth" class="health-result" :class="{ ok: aiHealth.ok }">
            <strong>{{ aiHealth.model }}</strong>
            <span>{{ aiHealth.message }}<template v-if="aiHealth.latencyMs"> · {{ aiHealth.latencyMs }}ms</template></span>
          </div>
          <p v-else-if="healthMessage" class="cloud-message">{{ healthMessage }}</p>
        </div>

        <div class="card backup-card">
          <h2>隐私和备份</h2>
          <p>本机计划、错题和闪卡可以导出成 JSON。写作 AI 评分默认由 DeepSeek 处理，口语和备用评分由 Gemini 处理。</p>
          <button class="btn btn-secondary" @click="exportLocalBackup">导出本机备份</button>
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import { useAuthStore } from '@/stores/supabase-auth'
import { useFlashcardStore } from '@/stores/flashcard'
import { useGamificationStore } from '@/stores/gamification'
import { checkAiHealth, type AiHealthResult } from '@/services/aiHealth'
import { IELTS_BAND_OPTIONS, formatProfileSummary } from '@/services/privateStudyPlan'
import type { SkillKey } from '@/types'

const store = useDashboardStore()
const auth = useAuthStore()
const flashcards = useFlashcardStore()
const gamification = useGamificationStore()

const currentBandOptions = IELTS_BAND_OPTIONS
const targetBandOptions = IELTS_BAND_OPTIONS
const skillOptions: { key: SkillKey; label: string }[] = [
  { key: 'L', label: '听力' },
  { key: 'R', label: '阅读' },
  { key: 'W', label: '写作' },
  { key: 'S', label: '口语' },
]

const form = reactive(cloneProfile())
const savedMessage = ref('')
const email = ref('')
const password = ref('')
const cloudMessage = ref('')
const cloudBusy = ref(false)
const settingsBusy = ref(false)
const healthChecking = ref(false)
const healthMessage = ref('')
const aiHealth = ref<AiHealthResult | null>(null)
const profileSummary = computed(() => formatProfileSummary(store.privateProfile))

onMounted(() => {
  auth.checkSession()
})

async function saveSettings() {
  settingsBusy.value = true
  savedMessage.value = ''
  try {
    await store.savePrivateProfile(form)
    savedMessage.value = '已保存。首页今日任务已按新目标更新。'
  } catch (error) {
    savedMessage.value = error instanceof Error ? `云端保存失败：${error.message}` : '云端保存失败。'
  } finally {
    settingsBusy.value = false
  }
}

async function resetSettings() {
  settingsBusy.value = true
  savedMessage.value = ''
  try {
    await store.resetPrivateProfile()
    Object.assign(form, cloneProfile())
    savedMessage.value = '已恢复默认私人计划。'
  } catch (error) {
    savedMessage.value = error instanceof Error ? `云端保存失败：${error.message}` : '云端保存失败。'
  } finally {
    settingsBusy.value = false
  }
}

async function signIn() {
  const { error } = await auth.signIn(email.value, password.value)
  cloudMessage.value = error ? error.message : '已登录，可以同步云端数据。'
}

async function signUp() {
  const { error } = await auth.signUp(email.value, password.value)
  cloudMessage.value = error ? error.message : '已注册。若 Supabase 要求邮箱验证，请先完成验证再登录。'
}

async function signOut() {
  await auth.signOut()
  cloudMessage.value = '已退出登录，本机仍保留本地计划。'
}

async function pushCloud() {
  if (!auth.user) return
  cloudBusy.value = true
  try {
    await Promise.all([
      store.pushToCloud(auth.user.id),
      flashcards.pushToCloud(auth.user.id),
    ])
    cloudMessage.value = '已上传到 Supabase，包含计划、进度、错题和闪卡。'
  } catch (error) {
    cloudMessage.value = error instanceof Error ? error.message : '云端上传失败。'
  } finally {
    cloudBusy.value = false
  }
}

async function pullCloud() {
  if (!auth.user) return
  cloudBusy.value = true
  try {
    await Promise.all([
      store.syncFromCloud(auth.user.id),
      flashcards.syncFromCloud(auth.user.id),
      gamification.syncFromCloud(auth.user.id),
    ])
    Object.assign(form, cloneProfile())
    cloudMessage.value = '已从 Supabase 恢复计划、进度、错题和闪卡。'
  } catch (error) {
    cloudMessage.value = error instanceof Error ? error.message : '云端恢复失败。'
  } finally {
    cloudBusy.value = false
  }
}

async function runHealthCheck() {
  healthChecking.value = true
  healthMessage.value = ''
  aiHealth.value = null
  try {
    aiHealth.value = await checkAiHealth()
  } catch (error) {
    healthMessage.value = error instanceof Error ? error.message : 'Gemini 检查失败。'
  } finally {
    healthChecking.value = false
  }
}

function exportLocalBackup() {
  const payload = {
    exportedAt: new Date().toISOString(),
    profile: store.privateProfile,
    tasks: store.tasks,
    recentErrors: store.recentErrors,
    flashcards: flashcards.cards,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `xiaoxiao-ielts-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function cloneProfile() {
  return {
    ...store.privateProfile,
    weakSkills: [...store.privateProfile.weakSkills],
  }
}
</script>

<style scoped>
.settings-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(300px, 0.6fr);
  gap: 1rem;
  align-items: start;
}

.settings-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cloud-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.cloud-header h2,
.profile-card h2,
.weak-section h2,
.actions-card h2,
.ai-health-card h2,
.backup-card h2 {
  font-size: 1rem;
}

.cloud-header p,
.actions-card p,
.ai-health-card p,
.backup-card p,
.cloud-message {
  margin-top: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.cloud-message {
  color: var(--primary-hover);
}

.auth-grid,
.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.875rem;
}

.cloud-actions,
.actions-card,
.ai-health-card,
.backup-card {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.input {
  width: 100%;
  min-height: 2.6rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--surface-elevated);
  color: var(--text-primary);
}

.input:focus {
  outline: none;
  border-color: rgba(124, 140, 255, 0.42);
  box-shadow: var(--focus-ring);
}

.weak-grid {
  display: grid;
  gap: 0.625rem;
  margin-top: 0.9rem;
}

.weak-option {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.7rem 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.weak-option input {
  accent-color: var(--primary);
}

.saved-msg {
  color: var(--success);
  font-size: 0.875rem;
}

.health-result {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.7rem 0.75rem;
  border: 1px solid rgba(77, 186, 140, 0.24);
  border-radius: var(--radius);
  background: rgba(77, 186, 140, 0.08);
}

.health-result strong {
  color: var(--success);
  font-size: 0.875rem;
}

.health-result span {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

@media (max-width: 1040px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .auth-grid,
  .settings-grid {
    grid-template-columns: 1fr;
  }
}
</style>
