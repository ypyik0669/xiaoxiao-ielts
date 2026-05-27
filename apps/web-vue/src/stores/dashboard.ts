import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { XP_RULES } from '@/types'
import type { CoachNote, ErrorLog, SkillScores, Task } from '@/types'
import { useAuthStore } from '@/stores/supabase-auth'
import { useGamificationStore } from '@/stores/gamification'
import {
  DAILY_PROGRESS_STORAGE_KEY,
  DEFAULT_PRIVATE_PROFILE,
  LEGACY_DAILY_PROGRESS_STORAGE_KEY,
  LEGACY_PRIVATE_PROFILE_STORAGE_KEY,
  PRIVATE_PROFILE_STORAGE_KEY,
  daysBetween,
  generateDailyTasks,
  getCurrentPlanWeek,
  mergeTaskProgress,
  normalizeProfile,
  todayIso,
  type DailyTaskProgress,
  type PrivateStudyProfile,
} from '@/services/privateStudyPlan'
import {
  fetchDailyProgress,
  fetchErrorLogs,
  fetchPrivateProfile,
  logStudySession,
  saveDailyProgressToCloud,
  saveErrorLog as saveErrorLogToCloud,
  savePrivateProfileToCloud,
} from '@/services/dataService'

const ERROR_LOGS_STORAGE_KEY = 'ielts.private.errorLogs'
const STORAGE_ERROR_MESSAGE = '浏览器存储空间不足，当前进度只保存在本页内。请清理空间后刷新。'

export const useDashboardStore = defineStore('dashboard', () => {
  const today = ref(todayIso())
  const cloudUserId = ref<string | null>(null)
  const privateProfile = ref<PrivateStudyProfile>(loadPrivateProfile(cloudUserId.value))
  const tasks = ref<Task[]>(loadTodayTasks(privateProfile.value, today.value, cloudUserId.value))
  const syncError = ref<string | null>(null)
  const dailyAllDoneLoggedDates = new Set<string>()
  let dailyAllDoneInFlight: string | null = null

  const predictedScores = computed<SkillScores>(() =>
    bandToSkillScores(privateProfile.value.currentBand)
  )

  const targetScore = computed(() => privateProfile.value.targetBand)
  const targetDate = computed(() => privateProfile.value.examDate)
  const currentWeek = computed(() => getCurrentPlanWeek(today.value, targetDate.value))

  const recentErrors = ref<ErrorLog[]>(loadRecentErrors(cloudUserId.value))

  const completedCount = computed(() => tasks.value.filter(t => t.done).length)
  const totalCount = computed(() => tasks.value.length)
  const completionRate = computed(() =>
    totalCount.value > 0 ? completedCount.value / totalCount.value : 0
  )
  const daysUntilExam = computed(() => Math.max(0, daysBetween(today.value, targetDate.value)))

  const nextAction = computed(() => {
    const nextTask = tasks.value.find(t => !t.done)
    if (nextTask) {
      return {
        title: `下一步：${nextTask.title}`,
        description: `建议现在直接进入对应练习页，完成 ${nextTask.duration} 后回来勾选。`,
      }
    }

    const weakest = recentErrors.value[0]
    if (!weakest) {
      return {
        title: '今天任务已完成',
        description: '睡前只做轻量复盘：看错题、背词块、准备明天第一项任务。',
      }
    }

    const skillLabels: Record<string, string> = {
      W: '写作',
      R: '阅读',
      S: '口语',
      L: '听力',
    }
    return {
      title: `优先修复：${weakest.tag}`,
      description: `最近${skillLabels[weakest.skill] || ''}积累最多的问题是：${weakest.description}。明天继续把它放进第一优先级。`,
    }
  })

  const coachNotes = computed<CoachNote[]>(() => [
    {
      id: `coach-${today.value}`,
      coachName: '私人陪练计划',
      note: nextAction.value.description,
      createdAt: today.value,
    },
  ])

  function toggleTask(id: number) {
    const task = tasks.value.find(t => t.id === id)
    if (!task) return
    task.done = !task.done
    saveDailyProgress()
  }

  async function savePrivateProfile(profile: Partial<PrivateStudyProfile>) {
    privateProfile.value = normalizeProfile(profile)
    if (!writeStorage(scopedStorageKey(PRIVATE_PROFILE_STORAGE_KEY, cloudUserId.value), privateProfile.value)) {
      recordLocalStorageError()
    }
    refreshTodayTasks()
    if (!cloudUserId.value) return
    try {
      await savePrivateProfileToCloud(privateProfile.value, cloudUserId.value)
    } catch (error) {
      recordSyncError(error)
      throw error
    }
  }

  async function resetPrivateProfile() {
    await savePrivateProfile(DEFAULT_PRIVATE_PROFILE)
  }

  function refreshTodayTasks() {
    today.value = todayIso()
    tasks.value = loadTodayTasks(privateProfile.value, today.value, cloudUserId.value)
  }

  function addRecentError(error: ErrorLog) {
    const existingIndex = recentErrors.value.findIndex(e => e.id === error.id)
    if (existingIndex >= 0) {
      recentErrors.value[existingIndex] = error
      if (!saveRecentErrors(recentErrors.value, cloudUserId.value)) recordLocalStorageError()
      saveErrorToActiveCloud(error)
      return
    }
    recentErrors.value.unshift(error)
    if (!saveRecentErrors(recentErrors.value, cloudUserId.value)) recordLocalStorageError()
    saveErrorToActiveCloud(error)
  }

  function resolveRecentError(id: string) {
    const existing = recentErrors.value.find(error => error.id === id)
    if (!existing) return null
    existing.resolved = true
    if (!saveRecentErrors(recentErrors.value, cloudUserId.value)) recordLocalStorageError()
    saveErrorToActiveCloud(existing)
    return existing
  }

  function getTaskProgress(): number {
    return completionRate.value
  }

  async function syncFromCloud(userId: string) {
    cloudUserId.value = userId
    syncError.value = null
    try {
      const [cloudProfile, cloudProgress, cloudErrors] = await Promise.all([
        fetchPrivateProfile(userId),
        fetchDailyProgress(userId, today.value),
        fetchErrorLogs(userId),
      ])

      if (cloudUserId.value !== userId) return

      const localProgress = readStorage<DailyTaskProgress>(scopedStorageKey(DAILY_PROGRESS_STORAGE_KEY, userId))
      const progress = resolveProgressConflict(localProgress, cloudProgress)

      if (cloudProfile) {
        privateProfile.value = normalizeProfile(cloudProfile)
        if (!writeStorage(scopedStorageKey(PRIVATE_PROFILE_STORAGE_KEY, userId), privateProfile.value)) {
          recordLocalStorageError()
        }
      }

      const generated = generateDailyTasks(privateProfile.value, today.value)
      tasks.value = progress ? mergeTaskProgress(generated, progress) : generated
      if (progress) {
        if (!writeStorage(scopedStorageKey(DAILY_PROGRESS_STORAGE_KEY, userId), progress)) {
          recordLocalStorageError()
        }
        if (progress === localProgress && progress !== cloudProgress) {
          await saveDailyProgressToCloud(progress, userId)
        }
      }

      recentErrors.value = cloudErrors
      if (!saveRecentErrors(recentErrors.value, userId)) recordLocalStorageError()
    } catch (error) {
      if (cloudUserId.value !== userId) return
      recordSyncError(error)
      throw error
    }
  }

  async function pushToCloud(userId: string) {
    cloudUserId.value = userId
    await Promise.all([
      savePrivateProfileToCloud(privateProfile.value, userId),
      saveDailyProgressToCloud({
        date: today.value,
        doneTaskIds: tasks.value.filter(task => task.done).map(task => task.id),
      }, userId),
      ...recentErrors.value.map(error => saveErrorLogToCloud(error, userId)),
    ])
  }

  function saveDailyProgress() {
    const progress = {
      date: today.value,
      doneTaskIds: tasks.value.filter(task => task.done).map(task => task.id),
      updatedAt: new Date().toISOString(),
    } satisfies DailyTaskProgress
    if (!writeStorage(scopedStorageKey(DAILY_PROGRESS_STORAGE_KEY, cloudUserId.value), progress)) {
      recordLocalStorageError()
    }
    saveDailyProgressToActiveCloud(progress)
    recordDailyAllDone(progress)
  }

  function connectCloudUser(userId: string | null) {
    cloudUserId.value = userId
    syncError.value = null
    privateProfile.value = loadPrivateProfile(userId)
    today.value = todayIso()
    tasks.value = loadTodayTasks(privateProfile.value, today.value, userId)
    recentErrors.value = loadRecentErrors(userId)
  }

  function saveDailyProgressToActiveCloud(progress: DailyTaskProgress) {
    if (!cloudUserId.value) return
    saveDailyProgressToCloud(progress, cloudUserId.value).catch(recordSyncError)
  }

  function recordDailyAllDone(progress: DailyTaskProgress) {
    if (!isDailyProgressComplete(progress)) return
    if (!cloudUserId.value) return
    if (dailyAllDoneLoggedDates.has(progress.date) || dailyAllDoneInFlight === progress.date) return

    const auth = useAuthStore()
    if (auth.user?.id !== cloudUserId.value) return

    dailyAllDoneInFlight = progress.date
    const userId = cloudUserId.value
    logStudySession(userId, 'review', 0, XP_RULES.daily_task_all_done, {
      date: progress.date,
      requestId: `daily-all-done-${progress.date}`,
    })
      .then(async () => {
        dailyAllDoneLoggedDates.add(progress.date)
        await useGamificationStore().syncFromCloud(userId)
      })
      .catch(recordSyncError)
      .finally(() => {
        if (dailyAllDoneInFlight === progress.date) dailyAllDoneInFlight = null
      })
  }

  function isDailyProgressComplete(progress: DailyTaskProgress) {
    return tasks.value.length > 0 && new Set(progress.doneTaskIds).size === tasks.value.length
  }

  function saveErrorToActiveCloud(error: ErrorLog) {
    if (!cloudUserId.value) return
    saveErrorLogToCloud(error, cloudUserId.value).catch(recordSyncError)
  }

  function recordSyncError(error: unknown) {
    syncError.value = error instanceof Error ? error.message : 'Dashboard cloud sync failed.'
  }

  function recordLocalStorageError() {
    syncError.value = STORAGE_ERROR_MESSAGE
  }

  return {
    today,
    privateProfile,
    tasks,
    syncError,
    predictedScores,
    targetScore,
    targetDate,
    currentWeek,
    recentErrors,
    coachNotes,
    completedCount,
    totalCount,
    completionRate,
    daysUntilExam,
    nextAction,
    toggleTask,
    savePrivateProfile,
    resetPrivateProfile,
    refreshTodayTasks,
    connectCloudUser,
    syncFromCloud,
    pushToCloud,
    addRecentError,
    resolveRecentError,
    getTaskProgress,
  }
})

function loadPrivateProfile(userId: string | null): PrivateStudyProfile {
  const saved = readStorage<PrivateStudyProfile>(scopedStorageKey(PRIVATE_PROFILE_STORAGE_KEY, userId))
    ?? readStorage<PrivateStudyProfile>(scopedStorageKey(LEGACY_PRIVATE_PROFILE_STORAGE_KEY, userId))
  return normalizeProfile(saved ?? DEFAULT_PRIVATE_PROFILE)
}

function loadTodayTasks(profile: PrivateStudyProfile, date: string, userId: string | null): Task[] {
  const generated = generateDailyTasks(profile, date)
  const progress = readStorage<DailyTaskProgress>(scopedStorageKey(DAILY_PROGRESS_STORAGE_KEY, userId))
    ?? readStorage<DailyTaskProgress>(scopedStorageKey(LEGACY_DAILY_PROGRESS_STORAGE_KEY, userId))
  return progress ? mergeTaskProgress(generated, progress) : generated
}

function loadRecentErrors(userId: string | null): ErrorLog[] {
  return readStorage<ErrorLog[]>(scopedStorageKey(ERROR_LOGS_STORAGE_KEY, userId)) ?? []
}

function saveRecentErrors(errors: ErrorLog[], userId: string | null) {
  return writeStorage(scopedStorageKey(ERROR_LOGS_STORAGE_KEY, userId), errors)
}

function resolveProgressConflict(
  localProgress: DailyTaskProgress | null,
  cloudProgress: DailyTaskProgress | null,
): DailyTaskProgress | null {
  if (!localProgress) return cloudProgress
  if (!cloudProgress) return localProgress
  if (localProgress.date !== cloudProgress.date) return cloudProgress

  return progressTimestamp(localProgress) > progressTimestamp(cloudProgress)
    ? localProgress
    : cloudProgress
}

function progressTimestamp(progress: DailyTaskProgress): number {
  const timestamp = progress.updatedAt ? Date.parse(progress.updatedAt) : 0
  return Number.isFinite(timestamp) ? timestamp : 0
}

function bandToSkillScores(currentBand: number): SkillScores {
  return {
    L: clampBand(currentBand + 0.25),
    R: clampBand(currentBand + 0.25),
    W: clampBand(currentBand - 0.25),
    S: clampBand(currentBand - 0.25),
    overall: clampBand(currentBand),
  }
}

function clampBand(value: number): number {
  return Math.min(9, Math.max(0, Math.round(value * 2) / 2))
}

function readStorage<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : null
  } catch {
    return null
  }
}

function writeStorage(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return true
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function scopedStorageKey(key: string, userId: string | null) {
  return `${key}:${userId ?? 'anonymous'}`
}
