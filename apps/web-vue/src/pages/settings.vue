<template>
  <section class="settings-page">
    <div class="settings-header">
      <h2 class="text-2xl font-semibold">私人备考设置</h2>
      <p class="text-sm text-muted">
        按她现在 5.0-5.5、目标 6.5-7.0、7-8 月考试来生成每天任务。
      </p>
    </div>

    <div class="card cloud-card">
      <div class="cloud-header">
        <div>
          <h3 class="font-semibold">云端同步</h3>
          <p class="text-sm text-muted">
            {{ auth.isLoggedIn ? `已登录：${auth.user?.email}` : '登录后可以把私人计划和今日进度同步到 Supabase。' }}
          </p>
        </div>
        <span class="cloud-status" :class="{ online: auth.isLoggedIn }">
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
        <button class="btn" @click="pushCloud">上传本地计划</button>
        <button class="btn btn-secondary" @click="pullCloud">从云端恢复</button>
        <button class="btn btn-secondary" @click="signOut">退出登录</button>
      </div>
      <p v-if="cloudMessage" class="cloud-message text-sm">{{ cloudMessage }}</p>
    </div>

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

    <div class="weak-section card">
      <h3 class="font-semibold">需要加强的科目</h3>
      <div class="weak-grid">
        <label v-for="skill in skillOptions" :key="skill.key" class="weak-option">
          <input
            type="checkbox"
            :value="skill.key"
            v-model="form.weakSkills"
          />
          <span>{{ skill.label }}</span>
        </label>
      </div>
    </div>

    <div class="actions">
      <button class="btn" @click="saveSettings">保存并重新生成今日任务</button>
      <button class="btn btn-secondary" @click="resetSettings">恢复默认私人计划</button>
      <span v-if="savedMessage" class="saved-msg text-sm">{{ savedMessage }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import { useAuthStore } from '@/stores/supabase-auth'
import type { SkillKey } from '@/types'

const store = useDashboardStore()
const auth = useAuthStore()

const currentBandOptions = [5.0, 5.25, 5.5, 5.75, 6.0]
const targetBandOptions = [6.5, 6.75, 7.0]
const skillOptions: { key: SkillKey; label: string }[] = [
  { key: 'L', label: '听力' },
  { key: 'R', label: '阅读' },
  { key: 'W', label: '写作' },
  { key: 'S', label: '口语' },
]

const form = reactive({ ...store.privateProfile })
const savedMessage = ref('')
const email = ref('')
const password = ref('')
const cloudMessage = ref('')

onMounted(() => {
  auth.checkSession()
})

function saveSettings() {
  store.savePrivateProfile(form)
  savedMessage.value = '已保存。首页今日任务已按新目标更新。'
}

function resetSettings() {
  store.resetPrivateProfile()
  Object.assign(form, store.privateProfile)
  savedMessage.value = '已恢复默认私人计划。'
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
  await store.pushToCloud(auth.user.id)
  cloudMessage.value = '已上传到 Supabase。'
}

async function pullCloud() {
  if (!auth.user) return
  await store.syncFromCloud(auth.user.id)
  Object.assign(form, store.privateProfile)
  cloudMessage.value = '已从 Supabase 恢复。'
}
</script>

<style scoped>
.settings-page {
  max-width: 880px;
}

.settings-header {
  margin-bottom: 1rem;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.875rem;
  margin-bottom: 1rem;
}

.cloud-card {
  margin-bottom: 1rem;
}

.cloud-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.875rem;
}

.cloud-status {
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

.cloud-status.online {
  color: var(--color-green);
  border-color: rgba(91, 240, 180, 0.3);
}

.auth-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.875rem;
}

.cloud-actions {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 0.625rem;
}

.cloud-message {
  margin-top: 0.75rem;
  color: var(--color-primary-light);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
}

.weak-section {
  margin-bottom: 1rem;
}

.weak-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.625rem;
  margin-top: 0.75rem;
}

.weak-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface-2);
  font-size: 0.875rem;
}

.actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-secondary {
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

.saved-msg {
  color: var(--color-green);
}

@media (max-width: 768px) {
  .settings-grid,
  .auth-grid,
  .weak-grid {
    grid-template-columns: 1fr;
  }
}
</style>
