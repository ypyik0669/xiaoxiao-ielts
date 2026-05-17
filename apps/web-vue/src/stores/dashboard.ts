import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { CoachNote, ErrorLog, SkillScores, Task } from '@/types'
import {
  DAILY_PROGRESS_STORAGE_KEY,
  DEFAULT_PRIVATE_PROFILE,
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
  saveDailyProgressToCloud,
  saveErrorLog as saveErrorLogToCloud,
  savePrivateProfileToCloud,
} from '@/services/dataService'

const ERROR_LOGS_STORAGE_KEY = 'ielts.private.errorLogs'

export const useDashboardStore = defineStore('dashboard', () => {
  const today = ref(todayIso())
  const privateProfile = ref<PrivateStudyProfile>(loadPrivateProfile())
  const tasks = ref<Task[]>(loadTodayTasks(privateProfile.value, today.value))

  const predictedScores = computed<SkillScores>(() =>
    bandToSkillScores(privateProfile.value.currentBand)
  )

  const streak = ref(7)
  const weeklyXP = ref(320)
  const maxWeeklyXP = ref(500)
  const targetScore = computed(() => privateProfile.value.targetBand)
  const targetDate = computed(() => privateProfile.value.examDate)
  const currentWeek = computed(() => getCurrentPlanWeek(today.value, targetDate.value))

  const recentErrors = ref<ErrorLog[]>(loadRecentErrors())

  const coachNotes = ref<CoachNote[]>([
    {
      id: 'c1',
      coachName: '私人陪练计划',
      note: '今天先完成听力和阅读的计时任务，晚上只做轻量复盘，保证能持续。',
      createdAt: today.value,
    },
  ])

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

  function toggleTask(id: number) {
    const task = tasks.value.find(t => t.id === id)
    if (!task) return
    task.done = !task.done
    saveDailyProgress()
  }

  function savePrivateProfile(profile: Partial<PrivateStudyProfile>) {
    privateProfile.value = normalizeProfile(profile)
    writeStorage(PRIVATE_PROFILE_STORAGE_KEY, privateProfile.value)
    refreshTodayTasks()
  }

  function resetPrivateProfile() {
    savePrivateProfile(DEFAULT_PRIVATE_PROFILE)
  }

  function refreshTodayTasks() {
    today.value = todayIso()
    tasks.value = loadTodayTasks(privateProfile.value, today.value)
  }

  function addRecentError(error: ErrorLog) {
    const existingIndex = recentErrors.value.findIndex(e => e.id === error.id)
    if (existingIndex >= 0) {
      recentErrors.value[existingIndex] = error
      return
    }
    recentErrors.value.unshift(error)
    saveRecentErrors(recentErrors.value)
  }

  function resolveRecentError(id: string) {
    const existing = recentErrors.value.find(error => error.id === id)
    if (!existing) return null
    existing.resolved = true
    saveRecentErrors(recentErrors.value)
    return existing
  }

  function getTaskProgress(): number {
    return completionRate.value
  }

  async function syncFromCloud(userId: string) {
    const [cloudProfile, cloudProgress, cloudErrors] = await Promise.all([
      fetchPrivateProfile(userId),
      fetchDailyProgress(userId, today.value),
      fetchErrorLogs(userId),
    ])

    if (cloudProfile) {
      privateProfile.value = normalizeProfile(cloudProfile)
      writeStorage(PRIVATE_PROFILE_STORAGE_KEY, privateProfile.value)
    }

    const generated = generateDailyTasks(privateProfile.value, today.value)
    tasks.value = cloudProgress ? mergeTaskProgress(generated, cloudProgress) : generated
    if (cloudProgress) {
      writeStorage(DAILY_PROGRESS_STORAGE_KEY, cloudProgress)
    }

    recentErrors.value = cloudErrors
    saveRecentErrors(recentErrors.value)
  }

  async function pushToCloud(userId: string) {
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
    writeStorage(DAILY_PROGRESS_STORAGE_KEY, {
      date: today.value,
      doneTaskIds: tasks.value.filter(task => task.done).map(task => task.id),
    } satisfies DailyTaskProgress)
  }

  return {
    today,
    privateProfile,
    tasks,
    predictedScores,
    streak,
    weeklyXP,
    maxWeeklyXP,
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
    syncFromCloud,
    pushToCloud,
    addRecentError,
    resolveRecentError,
    getTaskProgress,
  }
})

function loadPrivateProfile(): PrivateStudyProfile {
  const saved = readStorage<PrivateStudyProfile>(PRIVATE_PROFILE_STORAGE_KEY)
  return normalizeProfile(saved ?? DEFAULT_PRIVATE_PROFILE)
}

function loadTodayTasks(profile: PrivateStudyProfile, date: string): Task[] {
  const generated = generateDailyTasks(profile, date)
  const progress = readStorage<DailyTaskProgress>(DAILY_PROGRESS_STORAGE_KEY)
  return progress ? mergeTaskProgress(generated, progress) : generated
}

function loadRecentErrors(): ErrorLog[] {
  return readStorage<ErrorLog[]>(ERROR_LOGS_STORAGE_KEY) ?? []
}

function saveRecentErrors(errors: ErrorLog[]) {
  writeStorage(ERROR_LOGS_STORAGE_KEY, errors)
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

function writeStorage(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, JSON.stringify(value))
}
