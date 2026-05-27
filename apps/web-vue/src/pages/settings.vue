<template>
  <section class="page-shell settings-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">{{ tr('settings.kicker') }}</p>
        <h1 class="page-title">{{ tr('settings.title') }}</h1>
        <p class="page-subtitle">
          {{ profileSummary }}
        </p>
      </div>
    </header>

    <div class="settings-layout">
      <main class="settings-main">
        <div class="card appearance-card">
          <h2>{{ tr('settings.appearanceTitle') }}</h2>
          <div class="preference-grid">
            <div class="preference-group">
              <span class="preference-label">{{ tr('settings.themeLabel') }}</span>
              <div class="segmented-tabs" role="radiogroup" :aria-label="tr('settings.themeLabel')">
                <button
                  v-for="option in themeOptions"
                  :key="option.value"
                  class="segmented-tab"
                  :class="{ active: selectedTheme === option.value }"
                  type="button"
                  role="radio"
                  :aria-checked="selectedTheme === option.value"
                  @click="setTheme(option.value)"
                >
                  {{ tr(option.labelKey) }}
                </button>
              </div>
            </div>
            <div class="preference-group">
              <span class="preference-label">{{ tr('settings.localeLabel') }}</span>
              <div class="segmented-tabs" role="radiogroup" :aria-label="tr('settings.localeLabel')">
                <button
                  v-for="option in localeOptions"
                  :key="option.value"
                  class="segmented-tab"
                  :class="{ active: selectedLocale === option.value }"
                  type="button"
                  role="radio"
                  :aria-checked="selectedLocale === option.value"
                  @click="setLocale(option.value)"
                >
                  {{ tr(option.labelKey) }}
                </button>
              </div>
            </div>
          </div>
          <p class="preference-note">{{ tr('settings.localeNote') }}</p>
        </div>

        <div class="card cloud-card">
          <div class="cloud-header">
            <div>
              <h2>{{ tr('settings.cloudTitle') }}</h2>
              <p>
                {{ auth.isLoggedIn ? tr('settings.cloudSignedIn', { email: auth.user?.email ?? '' }) : tr('settings.cloudSignedOut') }}
              </p>
            </div>
            <span class="status-pill" :class="{ success: auth.isLoggedIn }">
              {{ auth.isLoggedIn ? tr('settings.cloudConnected') : tr('settings.cloudDisconnected') }}
            </span>
          </div>

          <div v-if="!auth.isLoggedIn" class="auth-grid">
            <label class="field">
              <span>{{ tr('settings.email') }}</span>
              <input v-model="email" class="input" type="email" placeholder="private@example.com" />
            </label>
            <label class="field">
              <span>{{ tr('settings.password') }}</span>
              <input v-model="password" class="input" type="password" :placeholder="tr('settings.passwordPlaceholder')" />
            </label>
            <div class="cloud-actions">
              <button class="btn" :disabled="auth.loading" @click="signIn">{{ tr('settings.signIn') }}</button>
              <button class="btn btn-secondary" :disabled="auth.loading" @click="signUp">{{ tr('settings.signUp') }}</button>
            </div>
          </div>

          <div v-else class="cloud-actions">
            <button class="btn" :disabled="cloudBusy" @click="pushCloud">{{ tr('settings.pushCloud') }}</button>
            <button class="btn btn-secondary" :disabled="cloudBusy" @click="pullCloud">{{ tr('settings.pullCloud') }}</button>
            <button class="btn btn-secondary" :disabled="cloudBusy" @click="signOut">{{ tr('settings.signOut') }}</button>
          </div>
          <p v-if="cloudMessage" class="cloud-message">{{ cloudMessage }}</p>
        </div>

        <div class="card profile-card">
          <h2>{{ tr('settings.profileTitle') }}</h2>
          <div class="settings-grid">
            <label class="field">
              <span>{{ tr('settings.learnerName') }}</span>
              <input v-model="form.learnerName" class="input" />
            </label>

            <label class="field">
              <span>{{ tr('settings.currentBand') }}</span>
              <select v-model.number="form.currentBand" class="input">
                <option v-for="band in currentBandOptions" :key="band" :value="band">{{ band }}</option>
              </select>
            </label>

            <label class="field">
              <span>{{ tr('settings.targetBand') }}</span>
              <select v-model.number="form.targetBand" class="input">
                <option v-for="band in targetBandOptions" :key="band" :value="band">{{ band }}</option>
              </select>
            </label>

            <label class="field">
              <span>{{ tr('settings.examDate') }}</span>
              <input v-model="form.examDate" type="date" class="input" />
            </label>

            <label class="field">
              <span>{{ tr('settings.daytimeBlock') }}</span>
              <input v-model="form.daytimeBlock" class="input" />
            </label>

            <label class="field">
              <span>{{ tr('settings.eveningBlock') }}</span>
              <input v-model="form.eveningBlock" class="input" />
            </label>

            <label class="field">
              <span>{{ tr('settings.sleepTime') }}</span>
              <input v-model="form.sleepTime" class="input" />
            </label>
          </div>
        </div>
      </main>

      <aside class="right-rail">
        <div class="card weak-section">
          <h2>{{ tr('settings.weakSkillsTitle') }}</h2>
          <div class="weak-grid">
            <label v-for="skill in skillOptions" :key="skill.key" class="weak-option">
              <input
                v-model="form.weakSkills"
                type="checkbox"
                :value="skill.key"
              />
              <span>{{ tr(skill.labelKey) }}</span>
            </label>
          </div>
        </div>

        <div class="card actions-card">
          <h2>{{ tr('settings.savePlanTitle') }}</h2>
          <p>{{ tr('settings.savePlanCopy') }}</p>
          <button class="btn" :disabled="settingsBusy" @click="saveSettings">{{ tr('settings.savePlanButton') }}</button>
          <button class="btn btn-secondary" :disabled="settingsBusy" @click="resetSettings">{{ tr('settings.resetPlanButton') }}</button>
          <span v-if="savedMessage" class="saved-msg">{{ savedMessage }}</span>
        </div>

        <div class="card ai-health-card">
          <h2>{{ tr('settings.aiHealthTitle') }}</h2>
          <p>{{ tr('settings.aiHealthCopy') }}</p>
          <button class="btn btn-secondary" :disabled="healthChecking || !auth.isLoggedIn" @click="runHealthCheck">
            {{ healthChecking ? tr('settings.aiHealthChecking') : tr('settings.aiHealthButton') }}
          </button>
          <div v-if="aiHealth" class="health-result" :class="{ ok: aiHealth.ok }">
            <strong>{{ aiHealth.model }}</strong>
            <span>{{ aiHealth.message }}<template v-if="aiHealth.latencyMs"> · {{ aiHealth.latencyMs }}ms</template></span>
          </div>
          <p v-else-if="healthMessage" class="cloud-message">{{ healthMessage }}</p>
        </div>

        <div class="card backup-card">
          <h2>{{ tr('settings.backupTitle') }}</h2>
          <p>{{ tr('settings.backupCopy') }}</p>
          <button class="btn btn-secondary" @click="exportLocalBackup">{{ tr('settings.backupButton') }}</button>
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
import { applyThemePreference, readThemePreference, writeThemePreference, type ThemePreference } from '@/services/theme'
import { applyLocale, readLocalePreference, t, writeLocalePreference, type Locale, type MessageKey } from '@/services/i18n'
import type { SkillKey } from '@/types'

const store = useDashboardStore()
const auth = useAuthStore()
const flashcards = useFlashcardStore()
const gamification = useGamificationStore()

const currentBandOptions = IELTS_BAND_OPTIONS
const targetBandOptions = IELTS_BAND_OPTIONS
const themeOptions: { value: ThemePreference; labelKey: MessageKey }[] = [
  { value: 'system', labelKey: 'settings.themeSystem' },
  { value: 'light', labelKey: 'settings.themeLight' },
  { value: 'dark', labelKey: 'settings.themeDark' },
]
const localeOptions: { value: Locale; labelKey: MessageKey }[] = [
  { value: 'zh-CN', labelKey: 'settings.localeZh' },
  { value: 'en-US', labelKey: 'settings.localeEn' },
]
const skillOptions: { key: SkillKey; labelKey: MessageKey }[] = [
  { key: 'L', labelKey: 'settings.skillListening' },
  { key: 'R', labelKey: 'settings.skillReading' },
  { key: 'W', labelKey: 'settings.skillWriting' },
  { key: 'S', labelKey: 'settings.skillSpeaking' },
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
const selectedTheme = ref<ThemePreference>(readThemePreference())
const selectedLocale = ref<Locale>(readLocalePreference())
const tr = (key: MessageKey, params?: Record<string, string | number>) => t(selectedLocale.value, key, params)

onMounted(() => {
  auth.checkSession()
  applyThemePreference(selectedTheme.value)
})

function setTheme(preference: ThemePreference) {
  selectedTheme.value = preference
  writeThemePreference(preference)
  applyThemePreference(preference)
}

function setLocale(locale: Locale) {
  selectedLocale.value = locale
  writeLocalePreference(locale)
  applyLocale(locale)
}

async function saveSettings() {
  settingsBusy.value = true
  savedMessage.value = ''
  try {
    await store.savePrivateProfile(form)
    savedMessage.value = tr('settings.saved')
  } catch (error) {
    savedMessage.value = error instanceof Error
      ? tr('settings.cloudSaveFailedWithMessage', { message: error.message })
      : tr('settings.cloudSaveFailed')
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
    savedMessage.value = tr('settings.reset')
  } catch (error) {
    savedMessage.value = error instanceof Error
      ? tr('settings.cloudSaveFailedWithMessage', { message: error.message })
      : tr('settings.cloudSaveFailed')
  } finally {
    settingsBusy.value = false
  }
}

async function signIn() {
  const { error } = await auth.signIn(email.value, password.value)
  cloudMessage.value = error ? error.message : tr('settings.signInSuccess')
}

async function signUp() {
  const { error } = await auth.signUp(email.value, password.value)
  cloudMessage.value = error ? error.message : tr('settings.signUpSuccess')
}

async function signOut() {
  await auth.signOut()
  cloudMessage.value = tr('settings.signOutSuccess')
}

async function pushCloud() {
  if (!auth.user) return
  cloudBusy.value = true
  try {
    await Promise.all([
      store.pushToCloud(auth.user.id),
      flashcards.pushToCloud(auth.user.id),
    ])
    cloudMessage.value = tr('settings.pushSuccess')
  } catch (error) {
    cloudMessage.value = error instanceof Error ? error.message : tr('settings.pushFailed')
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
    cloudMessage.value = tr('settings.pullSuccess')
  } catch (error) {
    cloudMessage.value = error instanceof Error ? error.message : tr('settings.pullFailed')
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
    healthMessage.value = error instanceof Error ? error.message : tr('settings.healthFailed')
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
.appearance-card h2,
.profile-card h2,
.weak-section h2,
.actions-card h2,
.ai-health-card h2,
.backup-card h2 {
  font-size: 1rem;
}

.cloud-header p,
.preference-note,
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

.preference-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.875rem;
  margin-top: 0.9rem;
}

.preference-group {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.preference-label {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.preference-note {
  margin-top: 0.75rem;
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
  .preference-grid,
  .settings-grid {
    grid-template-columns: 1fr;
  }
}
</style>
