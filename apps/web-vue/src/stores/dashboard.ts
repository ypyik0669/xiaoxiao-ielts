import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Task, SkillScores, ErrorLog, CoachNote } from '@/types'

export const useDashboardStore = defineStore('dashboard', () => {
  // ===== State =====

  const tasks = ref<Task[]>([
    {
      id: 1,
      skill: 'L',
      title: '听力 Section 3 计时练习',
      duration: '35 分钟',
      minutes: 35,
      done: false,
      route: '/listening',
    },
    {
      id: 2,
      skill: 'W',
      title: '写作 Task 2 一稿',
      duration: '40 分钟',
      minutes: 40,
      done: false,
      route: '/writing',
    },
    {
      id: 3,
      skill: 'W',
      title: '写作二稿重写',
      duration: '20 分钟',
      minutes: 20,
      done: false,
      route: '/writing',
    },
    {
      id: 4,
      skill: 'S',
      title: '口语 Part 2 重录',
      duration: '12 分钟',
      minutes: 12,
      done: false,
      route: '/speaking',
    },
    {
      id: 5,
      skill: 'vocab',
      title: '词块闪卡复习',
      duration: '20 分钟',
      minutes: 20,
      done: true,
      route: '/flashcards',
    },
  ])

  const predictedScores = ref<SkillScores>({
    L: 6.5,
    R: 6.0,
    W: 5.5,
    S: 5.5,
    overall: 6.0,
  })

  const streak = ref(7)
  const weeklyXP = ref(320)
  const maxWeeklyXP = ref(500)
  const targetScore = ref(6.5)
  const targetDate = ref('2026-08-01')

  const recentErrors = ref<ErrorLog[]>([
    {
      id: 'e1',
      skill: 'W',
      tag: '观点展开不足',
      description: '主体段缺少"解释-例子-结果"三层展开',
      createdAt: '2026-05-13',
    },
    {
      id: 'e2',
      skill: 'R',
      tag: 'Not Given 判断失误',
      description: '无法准确区分 False 和 Not Given',
      createdAt: '2026-05-12',
    },
    {
      id: 'e3',
      skill: 'S',
      tag: 'filler 词过多',
      description: 'filler 词占比超过 8%，影响流利度评分',
      createdAt: '2026-05-11',
    },
  ])

  const coachNotes = ref<CoachNote[]>([
    {
      id: 'c1',
      coachName: '伴学教练',
      note: '你的 Task 2 结构比上周清晰多了，继续保持这个节奏！',
      createdAt: '2026-05-13',
    },
  ])

  // ===== Computed =====

  const completedCount = computed(() => tasks.value.filter(t => t.done).length)
  const totalCount = computed(() => tasks.value.length)
  const completionRate = computed(() =>
    totalCount.value > 0 ? completedCount.value / totalCount.value : 0
  )

  const daysUntilExam = computed(() => {
    const now = new Date()
    const exam = new Date(targetDate.value)
    return Math.max(0, Math.ceil((exam.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  })

  const nextAction = computed(() => {
    const weakest = recentErrors.value[0]
    if (!weakest) {
      return {
        title: '开始今天的训练',
        description: '从听力或写作开始，完成每日第一个任务！',
      }
    }
    const skillLabels: Record<string, string> = {
      W: '写作', R: '阅读', S: '口语', L: '听力',
    }
    return {
      title: `优先修复：${weakest.tag}`,
      description: `最近${skillLabels[weakest.skill] || ''}积累最多的问题——${weakest.description}。建议优先完成相关训练任务。`,
    }
  })

  // ===== Actions =====

  function toggleTask(id: number) {
    const task = tasks.value.find(t => t.id === id)
    if (task) {
      task.done = !task.done
    }
  }

  function getTaskProgress(): number {
    return completionRate.value
  }

  return {
    // State
    tasks,
    predictedScores,
    streak,
    weeklyXP,
    maxWeeklyXP,
    targetScore,
    targetDate,
    recentErrors,
    coachNotes,
    // Computed
    completedCount,
    totalCount,
    completionRate,
    daysUntilExam,
    nextAction,
    // Actions
    toggleTask,
    getTaskProgress,
  }
})
